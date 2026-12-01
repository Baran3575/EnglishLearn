export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function speakEnglish(
  text: string,
  rate = 0.96,
  onEnd?: () => void
): void {
  if (!isSpeechSynthesisSupported()) {
    onEnd?.();
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = rate;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => v.lang.startsWith('en-US') && v.localService) ||
      voices.find((v) => v.lang.startsWith('en-US')) ||
      voices.find((v) => v.lang.startsWith('en'));
    if (preferred) {
      utterance.voice = preferred;
    }

    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utterance);
  } catch {
    onEnd?.();
  }
}

export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[.,!?;:'"’`-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array(n + 1).fill(0)
  );
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

export function scorePronunciationMatch(
  spoken: string,
  expected: string
): { score: number; matchedWords: string[]; missedWords: string[] } {
  const normSpoken = normalizeText(spoken);
  const normExpected = normalizeText(expected);
  if (!normSpoken || !normExpected) {
    return { score: 0, matchedWords: [], missedWords: normExpected.split(' ') };
  }

  const maxLen = Math.max(normSpoken.length, normExpected.length);
  const charDist = levenshtein(normSpoken, normExpected);
  const charScore = Math.max(0, Math.round(((maxLen - charDist) / maxLen) * 100));

  const spokenWords = new Set(normSpoken.split(' '));
  const expectedWords = normExpected.split(' ');
  const matchedWords: string[] = [];
  const missedWords: string[] = [];

  for (const w of expectedWords) {
    if (spokenWords.has(w)) {
      matchedWords.push(w);
    } else {
      missedWords.push(w);
    }
  }

  const wordScore = Math.round((matchedWords.length / expectedWords.length) * 100);
  const score = Math.round(wordScore * 0.65 + charScore * 0.35);
  return { score, matchedWords, missedWords };
}

interface RecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function createSpeechRecognizer(callbacks: {
  onResult: (transcript: string) => void;
  onError: (err: string) => void;
  onEnd: () => void;
}): RecognitionInstance | null {
  if (!isSpeechRecognitionSupported()) return null;
  const w = window as unknown as Record<string, new () => RecognitionInstance>;
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  const recognition = new Ctor();
  recognition.lang = 'en-US';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event) => {
    const transcript = event.results[0]?.[0]?.transcript ?? '';
    callbacks.onResult(transcript);
  };
  recognition.onerror = (event) => {
    callbacks.onError(event.error);
  };
  recognition.onend = () => {
    callbacks.onEnd();
  };

  return recognition;
}

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  return audioCtx;
}

export function playFeedbackSound(
  kind: 'correct' | 'wrong' | 'complete',
  enabled: boolean
): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const now = ctx.currentTime;

    const playTone = (
      freq: number,
      startOffset: number,
      duration: number,
      type: OscillatorType,
      gainVal: number
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(gainVal, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration);
    };

    if (kind === 'correct') {
      playTone(523.25, 0, 0.12, 'sine', 0.14);
      playTone(659.25, 0.08, 0.18, 'sine', 0.14);
    } else if (kind === 'wrong') {
      playTone(220, 0, 0.14, 'triangle', 0.14);
      playTone(175, 0.1, 0.2, 'triangle', 0.12);
    } else {
      playTone(523.25, 0, 0.14, 'sine', 0.14);
      playTone(659.25, 0.1, 0.14, 'sine', 0.14);
      playTone(783.99, 0.2, 0.16, 'sine', 0.14);
      playTone(1046.5, 0.32, 0.28, 'sine', 0.16);
    }
  } catch {
    // Ignore audio context errors on restricted webviews
  }
}
