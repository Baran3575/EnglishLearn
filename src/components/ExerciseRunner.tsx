import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Eye,
  HelpCircle,
  Mic,
  RotateCcw,
  SkipForward,
  Volume2,
  X,
} from 'lucide-react';
import { ExerciseItem, MatchingPair } from '../types/learning';
import {
  RecognizerHandle,
  createSpeechRecognizer,
  getTierSpeechRate,
  isSpeechRecognitionSupported,
  playFeedbackSound,
  scorePronunciationMatch,
  speakEnglish,
  stopSpeech,
} from '../engine/speechEngine';

interface ExerciseRunnerProps {
  exercise: ExerciseItem;
  soundEnabled: boolean;
  allowSkipAudio?: boolean;
  allowDontKnow?: boolean;
  onComplete: (result: {
    correct: boolean;
    skipped?: boolean;
    unknown?: boolean;
    skill: ExerciseItem['skill'];
  }) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export const ExerciseRunner: React.FC<ExerciseRunnerProps> = ({
  exercise,
  soundEnabled,
  allowSkipAudio = true,
  allowDontKnow = false,
  onComplete,
}) => {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [selectedWordIndices, setSelectedWordIndices] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showListeningText, setShowListeningText] = useState(false);

  const [isListeningMic, setIsListeningMic] = useState(false);
  const [spokenText, setSpokenText] = useState('');
  const [pronunciationScore, setPronunciationScore] = useState<number | null>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);

  const [selectedTr, setSelectedTr] = useState<string | null>(null);
  const [selectedEn, setSelectedEn] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongPairFlash, setWrongPairFlash] = useState(false);

  const [speakingSource, setSpeakingSource] = useState<'normal' | 'slow' | null>(
    null
  );
  const audioPlayIdRef = useRef(0);
  const wrongPairTimerRef = useRef<number | null>(null);
  const micBusyRef = useRef(false);
  const recognizerRef = useRef<RecognizerHandle | null>(null);

  const clearWrongPairTimer = () => {
    if (wrongPairTimerRef.current !== null) {
      window.clearTimeout(wrongPairTimerRef.current);
      wrongPairTimerRef.current = null;
    }
  };

  const shuffledEnPairs = useMemo<MatchingPair[]>(() => {
    if (!exercise.pairs) return [];
    return [...exercise.pairs].sort((a, b) => a.en.localeCompare(b.en));
  }, [exercise.pairs]);

  useEffect(() => {
    audioPlayIdRef.current += 1;
    clearWrongPairTimer();
    if (recognizerRef.current) {
      try {
        recognizerRef.current.stop();
      } catch {
        // Ignore recognizer stop errors during exercise reset
      }
      recognizerRef.current = null;
    }
    stopSpeech();
    micBusyRef.current = false;
    setSpeakingSource(null);
    setSelectedOption(null);
    setSelectedWordIndices([]);
    setChecked(false);
    setIsCorrect(false);
    setShowListeningText(false);
    setIsListeningMic(false);
    setSpokenText('');
    setPronunciationScore(null);
    setSpeechError(null);
    setSelectedTr(null);
    setSelectedEn(null);
    setMatchedIds([]);
    setWrongPairFlash(false);

    return () => {
      audioPlayIdRef.current += 1;
      clearWrongPairTimer();
      if (recognizerRef.current) {
        try {
          recognizerRef.current.stop();
        } catch {
          // Ignore recognizer cleanup errors on unmount
        }
        recognizerRef.current = null;
      }
      stopSpeech();
      micBusyRef.current = false;
    };
  }, [exercise.id]);

  const tierNormalRate = getTierSpeechRate(exercise.tier);
  const tierSlowRate = Math.max(0.62, Number((tierNormalRate - 0.22).toFixed(2)));

  const handlePlayAudio = (source: 'normal' | 'slow' = 'normal') => {
    if (!exercise.audioText) return;
    const rate = source === 'slow' ? tierSlowRate : tierNormalRate;
    const playId = ++audioPlayIdRef.current;
    setSpeakingSource(source);
    speakEnglish(exercise.audioText, rate, () => {
      if (audioPlayIdRef.current === playId) {
        setSpeakingSource(null);
      }
    });
  };

  const builtSentence = useMemo(() => {
    if (!exercise.wordBank) return '';
    return selectedWordIndices.map((idx) => exercise.wordBank![idx]).join(' ');
  }, [exercise.wordBank, selectedWordIndices]);

  const canCheck = useMemo(() => {
    if (exercise.kind === 'word_bank') return selectedWordIndices.length > 0;
    if (exercise.kind === 'speaking') return pronunciationScore !== null;
    if (exercise.kind === 'matching') {
      return Boolean(exercise.pairs && matchedIds.length === exercise.pairs.length);
    }
    return selectedOption !== null;
  }, [
    exercise.kind,
    exercise.pairs,
    matchedIds.length,
    pronunciationScore,
    selectedOption,
    selectedWordIndices.length,
  ]);

  const handleCheck = () => {
    audioPlayIdRef.current += 1;
    if (recognizerRef.current) {
      try {
        recognizerRef.current.stop();
      } catch {
        // Ignore recognizer stop errors on check
      }
      recognizerRef.current = null;
    }
    stopSpeech();
    setSpeakingSource(null);
    micBusyRef.current = false;
    setIsListeningMic(false);

    let ok = false;
    if (exercise.kind === 'word_bank') {
      ok =
        builtSentence.trim().toLowerCase() ===
        exercise.correctAnswer.trim().toLowerCase();
    } else if (exercise.kind === 'speaking') {
      ok = (pronunciationScore ?? 0) >= 60;
    } else if (exercise.kind === 'matching') {
      ok = true;
    } else {
      ok = selectedOption === exercise.correctAnswer;
    }

    setIsCorrect(ok);
    setChecked(true);
    playFeedbackSound(ok ? 'correct' : 'wrong', soundEnabled);
  };

  const handleStartMic = () => {
    if (checked || isListeningMic || micBusyRef.current) {
      return;
    }
    setSpeechError(null);
    if (!isSpeechRecognitionSupported()) {
      setSpeechError(
        'Tarayıcıda mikrofon tanıma bulunamadı. Sesli tekrar ettikten sonra "Sesli Tekrar Ettim" butonunu kullanabilirsin.'
      );
      return;
    }
    const recognizer = createSpeechRecognizer({
      onResult: (transcript) => {
        setSpokenText(transcript);
        const match = scorePronunciationMatch(transcript, exercise.correctAnswer);
        setPronunciationScore(match.score);
      },
      onError: (err) => {
        micBusyRef.current = false;
        recognizerRef.current = null;
        setIsListeningMic(false);
        setSpeechError(
          err === 'not-allowed'
            ? 'Mikrofon izni verilmedi. İzin verebilir veya bu adımı atlayabilirsin.'
            : 'Ses net algılanamadı. Tekrar deneyebilir veya atlayabilirsin.'
        );
      },
      onEnd: () => {
        micBusyRef.current = false;
        recognizerRef.current = null;
        setIsListeningMic(false);
      },
    });
    if (recognizer) {
      try {
        micBusyRef.current = true;
        recognizerRef.current = recognizer;
        setIsListeningMic(true);
        recognizer.start();
      } catch {
        micBusyRef.current = false;
        recognizerRef.current = null;
        setIsListeningMic(false);
        setSpeechError('Mikrofon başlatılamadı. Tekrar deneyebilir veya atlayabilirsin.');
      }
    }
  };

  const handlePairClick = (side: 'tr' | 'en', id: string) => {
    if (
      matchedIds.includes(id) ||
      checked ||
      wrongPairFlash ||
      wrongPairTimerRef.current !== null
    ) {
      return;
    }
    const nextTr = side === 'tr' ? id : selectedTr;
    const nextEn = side === 'en' ? id : selectedEn;
    if (side === 'tr') setSelectedTr(id);
    if (side === 'en') setSelectedEn(id);

    if (nextTr && nextEn) {
      if (nextTr === nextEn) {
        const nextMatched = [...matchedIds, nextTr];
        setMatchedIds(nextMatched);
        setSelectedTr(null);
        setSelectedEn(null);
        playFeedbackSound('correct', soundEnabled);
        if (exercise.pairs && nextMatched.length === exercise.pairs.length) {
          setIsCorrect(true);
          setChecked(true);
        }
      } else {
        clearWrongPairTimer();
        setWrongPairFlash(true);
        playFeedbackSound('wrong', soundEnabled);
        wrongPairTimerRef.current = window.setTimeout(() => {
          wrongPairTimerRef.current = null;
          setSelectedTr(null);
          setSelectedEn(null);
          setWrongPairFlash(false);
        }, 420);
      }
    }
  };

  return (
    <div key={exercise.id} className="exercise-runner motion-enter">
      <div className="scroll-pane exercise-scroll-pane">
        <div>
          <h2 className="h2-section">{exercise.promptTr}</h2>
          {exercise.promptEn && (
            <div
              className="inset-band"
              style={{ marginTop: '0.55rem', fontWeight: 600, color: 'var(--ink)' }}
            >
              {exercise.promptEn}
            </div>
          )}
          {exercise.passageEn && (
            <div
              className="inset-band callout-note"
              style={{
                marginTop: '0.55rem',
                lineHeight: 1.6,
                color: 'var(--ink)',
              }}
            >
              {exercise.passageEn}
            </div>
          )}
        </div>

        {(exercise.kind === 'listening' || exercise.kind === 'speaking') &&
          exercise.audioText && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.55rem' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => handlePlayAudio('normal')}
                >
                  <Volume2 size={16} />
                  <span className={`waveform-bars ${speakingSource === 'normal' ? 'active' : ''}`}>
                    <span className="waveform-bar" />
                    <span className="waveform-bar" />
                    <span className="waveform-bar" />
                    <span className="waveform-bar" />
                  </span>
                  {speakingSource === 'normal' ? 'Okunuyor' : `Dinle (${tierNormalRate}x)`}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => handlePlayAudio('slow')}
                >
                  <span className={`waveform-bars ${speakingSource === 'slow' ? 'active' : ''}`}>
                    <span className="waveform-bar" />
                    <span className="waveform-bar" />
                    <span className="waveform-bar" />
                    <span className="waveform-bar" />
                  </span>
                  {speakingSource === 'slow' ? 'Okunuyor' : `Yavaş (${tierSlowRate}x)`}
                </button>
                {exercise.kind === 'listening' && (
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => setShowListeningText((v) => !v)}
                  >
                    <Eye size={16} />
                    {showListeningText ? 'Metni Gizle' : 'Metni Göster'}
                  </button>
                )}
                {allowSkipAudio && (
                  <button
                    type="button"
                    disabled={checked}
                    tabIndex={checked ? -1 : 0}
                    aria-hidden={checked}
                    style={
                      checked
                        ? { visibility: 'hidden', pointerEvents: 'none' }
                        : undefined
                    }
                    className="btn-ghost"
                    onClick={() => {
                      stopSpeech();
                      onComplete({
                        correct: false,
                        skipped: true,
                        skill: exercise.skill,
                      });
                    }}
                  >
                    <SkipForward size={15} />
                    {exercise.kind === 'listening'
                      ? 'Dinleyemiyorum (Atla)'
                      : 'Konuşamıyorum (Atla)'}
                  </button>
                )}
              </div>
              {showListeningText && (
                <div
                  className="inset-band small-text motion-enter"
                  style={{ color: 'var(--ink)' }}
                >
                  {exercise.audioText}
                </div>
              )}
            </div>
          )}

        {(exercise.kind === 'multiple_choice' ||
          exercise.kind === 'cloze' ||
          exercise.kind === 'listening' ||
          exercise.kind === 'reading') &&
          exercise.options && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              {exercise.options.map((opt, idx) => {
                const isSelected = selectedOption === opt;
                let stateClass = '';
                if (checked) {
                  if (opt === exercise.correctAnswer) stateClass = 'correct';
                  else if (isSelected) stateClass = 'wrong';
                } else if (isSelected) {
                  stateClass = 'selected';
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={checked}
                    className={`option-tile ${stateClass}`}
                    onClick={() => setSelectedOption(opt)}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                      <span className="option-index">{OPTION_LETTERS[idx] ?? idx + 1}</span>
                      <span>{opt}</span>
                    </span>
                    <span className="option-status-slot" aria-hidden="true">
                      {checked && opt === exercise.correctAnswer && (
                        <Check size={18} color="var(--correct-ink)" />
                      )}
                      {checked && isSelected && opt !== exercise.correctAnswer && (
                        <X size={18} color="var(--wrong-ink)" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

        {exercise.kind === 'word_bank' && exercise.wordBank && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div className="inset-band word-bank-well">
              {selectedWordIndices.length === 0 ? (
                <span className="small-text">Kelimelere sırayla dokunarak cümleyi kur.</span>
              ) : (
                selectedWordIndices.map((idx, pos) => (
                  <button
                    key={`${idx}-${pos}`}
                    type="button"
                    disabled={checked}
                    className="word-chip placed"
                    onClick={() =>
                      setSelectedWordIndices((prev) =>
                        prev.filter((_, i) => i !== pos)
                      )
                    }
                  >
                    {exercise.wordBank![idx]}
                  </button>
                ))
              )}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
              {exercise.wordBank.map((word, idx) => {
                const used = selectedWordIndices.includes(idx);
                return (
                  <button
                    key={`${word}-${idx}`}
                    type="button"
                    disabled={used || checked}
                    className={`word-chip ${used ? 'used' : ''}`}
                    onClick={() =>
                      setSelectedWordIndices((prev) => [...prev, idx])
                    }
                  >
                    {word}
                  </button>
                );
              })}
              <button
                type="button"
                disabled={checked || selectedWordIndices.length === 0}
                tabIndex={checked || selectedWordIndices.length === 0 ? -1 : 0}
                aria-hidden={checked || selectedWordIndices.length === 0}
                style={
                  checked || selectedWordIndices.length === 0
                    ? { visibility: 'hidden', pointerEvents: 'none' }
                    : undefined
                }
                className="btn-ghost"
                onClick={() => setSelectedWordIndices([])}
              >
                <RotateCcw size={15} />
                Temizle
              </button>
            </div>
          </div>
        )}

        {exercise.kind === 'speaking' && (
          <div className="inset-band" style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
              <button
                type="button"
                disabled={checked}
                aria-pressed={isListeningMic}
                className={`btn-primary ${isListeningMic ? 'is-recording' : ''}`}
                onClick={handleStartMic}
              >
                <Mic size={18} />
                <span className={`waveform-bars ${isListeningMic ? 'active' : ''}`}>
                  <span className="waveform-bar" />
                  <span className="waveform-bar" />
                  <span className="waveform-bar" />
                  <span className="waveform-bar" />
                </span>
                {isListeningMic ? 'Dinleniyor, konuş' : 'Mikrofona Konuş'}
              </button>

              <button
                type="button"
                disabled={checked}
                tabIndex={checked ? -1 : 0}
                aria-hidden={checked}
                style={
                  checked
                    ? { visibility: 'hidden', pointerEvents: 'none' }
                    : undefined
                }
                className="btn-secondary"
                onClick={() => {
                  stopSpeech();
                  micBusyRef.current = false;
                  setIsListeningMic(false);
                  setSpokenText(exercise.correctAnswer);
                  setPronunciationScore(88);
                }}
              >
                Sesli Tekrar Ettim
              </button>
            </div>

            {spokenText && (
              <div className="tabular small-text" style={{ color: 'var(--ink)' }}>
                Algılanan: <strong>{spokenText}</strong> · Eşleşme:{' '}
                <strong>%{pronunciationScore}</strong>
              </div>
            )}

            {speechError && (
              <p className="small-text" style={{ color: 'var(--ink)' }}>
                {speechError}
              </p>
            )}
          </div>
        )}

        {exercise.kind === 'matching' && exercise.pairs && (
          <div className="matching-grid">
            {exercise.pairs.map((trPair, idx) => {
              const enPair = shuffledEnPairs[idx];
              const trDone = matchedIds.includes(trPair.id);
              const trActive = selectedTr === trPair.id;
              const enDone = enPair ? matchedIds.includes(enPair.id) : false;
              const enActive = enPair ? selectedEn === enPair.id : false;

              return (
                <React.Fragment key={trPair.id}>
                  <button
                    type="button"
                    disabled={trDone || wrongPairFlash || checked}
                    className={`option-tile ${
                      trDone
                        ? 'correct'
                        : trActive
                        ? wrongPairFlash
                          ? 'wrong'
                          : 'selected'
                        : ''
                    }`}
                    onClick={() => handlePairClick('tr', trPair.id)}
                  >
                    <span>{trPair.tr}</span>
                  </button>
                  {enPair && (
                    <button
                      type="button"
                      disabled={enDone || wrongPairFlash || checked}
                      className={`option-tile ${
                        enDone
                          ? 'correct'
                          : enActive
                          ? wrongPairFlash
                            ? 'wrong'
                            : 'selected'
                          : ''
                      }`}
                      onClick={() => handlePairClick('en', enPair.id)}
                    >
                      <span>{enPair.en}</span>
                    </button>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        )}
      </div>

      {/* Reserved Footer Slot inside panel */}
      <div className="exercise-footer-slot">
        {checked ? (
          <div
            className={`inset-band exercise-feedback-banner motion-enter ${
              isCorrect ? '' : 'is-wrong'
            }`.trim()}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                flexWrap: 'wrap',
              }}
            >
              <strong
                style={{
                  color: isCorrect ? 'var(--correct-ink)' : 'var(--wrong-ink)',
                }}
              >
                {isCorrect ? 'Doğru yanıt!' : `Doğru: ${exercise.correctAnswer}`}
              </strong>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  stopSpeech();
                  onComplete({
                    correct: isCorrect,
                    skipped: false,
                    skill: exercise.skill,
                  });
                }}
              >
                Devam Et
              </button>
            </div>
            <p className="small-text" style={{ color: 'var(--ink)' }}>
              {exercise.explanationTr}
            </p>
          </div>
        ) : (
          <div className="exercise-action-row">
            {allowDontKnow ? (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  stopSpeech();
                  onComplete({
                    correct: false,
                    unknown: true,
                    skill: exercise.skill,
                  });
                }}
              >
                <HelpCircle size={16} />
                Bilmiyorum
              </button>
            ) : (
              <span />
            )}

            {exercise.kind !== 'matching' && (
              <button
                type="button"
                disabled={!canCheck}
                className="btn-primary"
                onClick={handleCheck}
              >
                Kontrol Et
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
