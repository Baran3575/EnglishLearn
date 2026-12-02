import { CefrTier } from '../types/learning';

const TIER_SPEECH_RATE: Record<CefrTier, number> = {
  A1: 0.78,
  A2: 0.85,
  'B1 Low': 0.90,
  'B1 Mid': 0.94,
  'B1 High': 0.98,
  'B2 Low': 1.02,
  'B2 Mid': 1.05,
  'B2 High': 1.08,
  'C1 Low': 1.12,
  'C1 Mid': 1.15,
  'C1 High': 1.18,
};

export function getTierSpeechRate(tier: CefrTier): number {
  return TIER_SPEECH_RATE[tier] ?? 0.95;
}

interface NativeSpeechBridge {
  isAvailable: () => boolean;
  speak: (text: string, rate: number) => void;
  stopSpeak: () => void;
  listen: () => void;
  stopListen?: () => void;
  setTheme?: (theme: string) => void;
}

function getNativeBridge(): NativeSpeechBridge | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { PeraNativeSpeech?: NativeSpeechBridge };
  return w.PeraNativeSpeech ?? null;
}

export function isSpeechSynthesisSupported(): boolean {
  if (getNativeBridge()) return true;
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function isSpeechRecognitionSupported(): boolean {
  if (getNativeBridge()) return true;
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

let activeUtterance: SpeechSynthesisUtterance | null = null;
let ttsSafetyTimer: number | null = null;
let voiceLoadTimer: number | null = null;
let pendingVoicesHandler: (() => void) | null = null;
let activeOnEnd: (() => void) | null = null;
let speechSeq = 0;

function clearPendingSpeechTimers(): void {
  if (typeof window === 'undefined') return;
  if (voiceLoadTimer !== null) {
    window.clearTimeout(voiceLoadTimer);
    voiceLoadTimer = null;
  }
  if (pendingVoicesHandler && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.removeEventListener(
        'voiceschanged',
        pendingVoicesHandler
      );
    } catch {
      // Ignore listener removal errors
    }
    pendingVoicesHandler = null;
  }
  if (ttsSafetyTimer !== null) {
    window.clearTimeout(ttsSafetyTimer);
    ttsSafetyTimer = null;
  }
}

export function stopSpeech(): void {
  speechSeq += 1;
  clearPendingSpeechTimers();

  if (activeUtterance) {
    activeUtterance.onend = null;
    activeUtterance.onerror = null;
    activeUtterance = null;
  }

  if (typeof window !== 'undefined') {
    const w = window as unknown as {
      __onNativeTtsEnd?: () => void;
      PeraNativeSpeech?: Partial<NativeSpeechBridge>;
    };
    w.__onNativeTtsEnd = undefined;

    try {
      w.PeraNativeSpeech?.stopSpeak?.();
    } catch {
      // Ignore Android bridge stopSpeak errors
    }

    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore Web Speech cancel errors
      }
    }
  }

  if (activeOnEnd) {
    const cb = activeOnEnd;
    activeOnEnd = null;
    cb();
  }
}

export function speakEnglish(
  text: string,
  rate = 0.96,
  onEnd?: () => void
): void {
  stopSpeech();

  const seq = ++speechSeq;
  activeOnEnd = onEnd ?? null;

  const finish = () => {
    if (seq !== speechSeq) return;
    clearPendingSpeechTimers();
    activeUtterance = null;
    if (typeof window !== 'undefined') {
      const w = window as unknown as { __onNativeTtsEnd?: () => void };
      w.__onNativeTtsEnd = undefined;
    }
    const cb = activeOnEnd;
    activeOnEnd = null;
    cb?.();
  };

  const nativeBridge = getNativeBridge();
  if (nativeBridge) {
    const w = window as unknown as { __onNativeTtsEnd?: () => void };
    w.__onNativeTtsEnd = finish;
    ttsSafetyTimer = window.setTimeout(finish, 9000);
    nativeBridge.speak(text, rate);
    return;
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    finish();
    return;
  }

  try {
    const utterance = new SpeechSynthesisUtterance(text);
    activeUtterance = utterance;
    utterance.lang = 'en-US';
    utterance.rate = rate;
    utterance.pitch = 1.0;

    const assignVoiceAndSpeak = () => {
      if (seq !== speechSeq) return;
      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((v) => v.lang === 'en-US' && v.localService) ||
        voices.find((v) => v.lang.startsWith('en-US')) ||
        voices.find((v) => v.lang.startsWith('en'));
      if (preferred) {
        utterance.voice = preferred;
      }

      utterance.onend = () => {
        finish();
      };
      utterance.onerror = () => {
        finish();
      };

      ttsSafetyTimer = window.setTimeout(finish, 10000);
      window.speechSynthesis.speak(utterance);
    };

    if (window.speechSynthesis.getVoices().length === 0) {
      let spoken = false;
      const triggerOnce = () => {
        if (spoken || seq !== speechSeq) return;
        spoken = true;
        if (voiceLoadTimer !== null) {
          window.clearTimeout(voiceLoadTimer);
          voiceLoadTimer = null;
        }
        if (pendingVoicesHandler) {
          window.speechSynthesis.removeEventListener(
            'voiceschanged',
            pendingVoicesHandler
          );
          pendingVoicesHandler = null;
        }
        assignVoiceAndSpeak();
      };
      pendingVoicesHandler = triggerOnce;
      window.speechSynthesis.addEventListener('voiceschanged', triggerOnce);
      voiceLoadTimer = window.setTimeout(triggerOnce, 250);
    } else {
      assignVoiceAndSpeak();
    }
  } catch {
    finish();
  }
}

export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/won't/g, 'will not')
    .replace(/can't/g, 'cannot')
    .replace(/n't/g, ' not')
    .replace(/'re/g, ' are')
    .replace(/'m/g, ' am')
    .replace(/'ll/g, ' will')
    .replace(/'ve/g, ' have')
    .replace(/'d/g, ' would')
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
  const score = Math.round(wordScore * 0.68 + charScore * 0.32);
  return { score, matchedWords, missedWords };
}

export interface RecognizerHandle {
  start: () => void;
  stop: () => void;
}

let activeRecognizer: RecognizerHandle | null = null;

export function stopActiveRecognition(): void {
  if (activeRecognizer) {
    const current = activeRecognizer;
    activeRecognizer = null;
    try {
      current.stop();
    } catch {
      // Ignore recognizer teardown errors
    }
  } else if (typeof window !== 'undefined') {
    const w = window as unknown as {
      __onNativeSpeechResult?: (t: string) => void;
      __onNativeSpeechError?: (e: string) => void;
      PeraNativeSpeech?: Partial<NativeSpeechBridge>;
    };
    w.__onNativeSpeechResult = undefined;
    w.__onNativeSpeechError = undefined;
    try {
      w.PeraNativeSpeech?.stopListen?.();
    } catch {
      // Ignore native stopListen errors
    }
  }
}

export function createSpeechRecognizer(callbacks: {
  onResult: (transcript: string) => void;
  onError: (err: string) => void;
  onEnd: () => void;
}): RecognizerHandle | null {
  stopActiveRecognition();

  const nativeBridge = getNativeBridge();
  if (nativeBridge) {
    let ended = false;
    const finishOnce = () => {
      if (ended) return;
      ended = true;
      if (activeRecognizer === handle) {
        activeRecognizer = null;
      }
      callbacks.onEnd();
    };

    const handle: RecognizerHandle = {
      start: () => {
        ended = false;
        activeRecognizer = handle;
        const w = window as unknown as {
          __onNativeSpeechResult?: (t: string) => void;
          __onNativeSpeechError?: (e: string) => void;
        };
        w.__onNativeSpeechResult = (t: string) => {
          if (ended) return;
          callbacks.onResult(t);
          finishOnce();
        };
        w.__onNativeSpeechError = (e: string) => {
          if (ended) return;
          callbacks.onError(e);
          finishOnce();
        };
        nativeBridge.listen();
      },
      stop: () => {
        const w = window as unknown as {
          __onNativeSpeechResult?: (t: string) => void;
          __onNativeSpeechError?: (e: string) => void;
        };
        w.__onNativeSpeechResult = undefined;
        w.__onNativeSpeechError = undefined;
        try {
          nativeBridge.stopListen?.();
        } catch {
          // Ignore native stopListen errors
        }
        finishOnce();
      },
    };
    return handle;
  }

  if (!isSpeechRecognitionSupported()) return null;
  const w = window as unknown as Record<
    string,
    new () => {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
      onerror: ((e: { error: string }) => void) | null;
      onend: (() => void) | null;
      start: () => void;
      stop: () => void;
      abort?: () => void;
    }
  >;
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  const recognition = new Ctor();
  recognition.lang = 'en-US';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  let ended = false;
  const finishOnce = () => {
    if (ended) return;
    ended = true;
    if (activeRecognizer === handle) {
      activeRecognizer = null;
    }
    callbacks.onEnd();
  };

  recognition.onresult = (event) => {
    if (ended) return;
    const transcript = event.results[0]?.[0]?.transcript ?? '';
    callbacks.onResult(transcript);
  };
  recognition.onerror = (event) => {
    if (ended) return;
    callbacks.onError(event.error);
  };
  recognition.onend = () => {
    finishOnce();
  };

  const handle: RecognizerHandle = {
    start: () => {
      ended = false;
      activeRecognizer = handle;
      recognition.start();
    },
    stop: () => {
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      try {
        if (typeof recognition.abort === 'function') {
          recognition.abort();
        } else {
          recognition.stop();
        }
      } catch {
        // Ignore abort/stop errors
      }
      finishOnce();
    },
  };

  return handle;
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

export function suspendAudioContext(): void {
  if (audioCtx && audioCtx.state === 'running') {
    try {
      void audioCtx.suspend();
    } catch {
      // Ignore AudioContext suspend errors
    }
  }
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
    // Ignore audio context errors
  }
}
