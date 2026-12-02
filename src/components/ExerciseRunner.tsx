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
  stopActiveRecognition,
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
  const micBusyRef = useRef(false);
  const recognizerRef = useRef<RecognizerHandle | null>(null);
  const wrongPairTimerRef = useRef<number | null>(null);
  const speechReqRef = useRef(0);

  const clearWrongPairTimer = () => {
    if (wrongPairTimerRef.current !== null) {
      window.clearTimeout(wrongPairTimerRef.current);
      wrongPairTimerRef.current = null;
    }
  };

  const stopMicSession = () => {
    if (recognizerRef.current) {
      try {
        recognizerRef.current.stop();
      } catch {
        // Ignore recognizer stop errors
      }
      recognizerRef.current = null;
    }
    stopActiveRecognition();
    micBusyRef.current = false;
  };

  const shuffledEnPairs = useMemo<MatchingPair[]>(() => {
    if (!exercise.pairs) return [];
    return [...exercise.pairs].sort((a, b) => a.en.localeCompare(b.en));
  }, [exercise.pairs]);

  useEffect(() => {
    speechReqRef.current += 1;
    clearWrongPairTimer();
    stopSpeech();
    stopMicSession();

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
    setSpeakingSource(null);

    return () => {
      speechReqRef.current += 1;
      clearWrongPairTimer();
      stopSpeech();
      stopMicSession();
    };
  }, [exercise.id]);

  const tierNormalRate = getTierSpeechRate(exercise.tier);
  const tierSlowRate = Math.max(0.62, Number((tierNormalRate - 0.22).toFixed(2)));

  const handlePlayAudio = (source: 'normal' | 'slow', rate: number) => {
    if (!exercise.audioText) return;
    stopSpeech();
    const reqId = ++speechReqRef.current;
    setSpeakingSource(source);
    speakEnglish(exercise.audioText, rate, () => {
      if (speechReqRef.current === reqId) {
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

  const handleCompleteAction = (result: {
    correct: boolean;
    skipped?: boolean;
    unknown?: boolean;
    skill: ExerciseItem['skill'];
  }) => {
    speechReqRef.current += 1;
    clearWrongPairTimer();
    stopSpeech();
    stopMicSession();
    setIsListeningMic(false);
    setSpeakingSource(null);
    onComplete(result);
  };

  const handleCheck = () => {
    speechReqRef.current += 1;
    stopSpeech();
    stopMicSession();
    setIsListeningMic(false);
    setSpeakingSource(null);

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
    speechReqRef.current += 1;
    stopSpeech();
    setSpeakingSource(null);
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
      wrongPairFlash ||
      wrongPairTimerRef.current !== null ||
      matchedIds.includes(id) ||
      checked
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
          speechReqRef.current += 1;
          stopSpeech();
          setSpeakingSource(null);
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
      <div className="scroll-pane" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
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
                  aria-pressed={speakingSource === 'normal'}
                  className={`btn-secondary ${speakingSource === 'normal' ? 'is-speaking' : ''}`}
                  onClick={() => handlePlayAudio('normal', tierNormalRate)}
                >
                  <Volume2 size={16} />
                  <span
                    className={`waveform-bars ${speakingSource === 'normal' ? 'active' : ''}`}
                  >
                    <span className="waveform-bar" />
                    <span className="waveform-bar" />
                    <span className="waveform-bar" />
                    <span className="waveform-bar" />
                  </span>
                  Dinle ({tierNormalRate}x)
                </button>
                <button
                  type="button"
                  aria-pressed={speakingSource === 'slow'}
                  className={`btn-secondary ${speakingSource === 'slow' ? 'is-speaking' : ''}`}
                  onClick={() => handlePlayAudio('slow', tierSlowRate)}
                >
                  <span
                    className={`waveform-bars ${speakingSource === 'slow' ? 'active' : ''}`}
                  >
                    <span className="waveform-bar" />
                    <span className="waveform-bar" />
                    <span className="waveform-bar" />
                    <span className="waveform-bar" />
                  </span>
                  Yavaş ({tierSlowRate}x)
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
                    className="btn-ghost"
                    onClick={() =>
                      handleCompleteAction({
                        correct: false,
                        skipped: true,
                        skill: exercise.skill,
                      })
                    }
                  >
                    <SkipForward size={15} />
                    {exercise.kind === 'listening'
                      ? 'Dinleyemiyorum (Atla)'
                      : 'Konuşamıyorum (Atla)'}
                  </button>
                )}
              </div>
              {showListeningText && (
                <div className="inset-band small-text" style={{ color: 'var(--ink)' }}>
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
                      {checked && opt === exercise.correctAnswer ? (
                        <Check size={18} color="var(--correct-ink)" />
                      ) : checked && isSelected && opt !== exercise.correctAnswer ? (
                        <X size={18} color="var(--wrong-ink)" />
                      ) : null}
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
              {selectedWordIndices.length > 0 && (
                <button
                  type="button"
                  disabled={checked}
                  className="btn-ghost"
                  onClick={() => setSelectedWordIndices([])}
                >
                  <RotateCcw size={15} />
                  Temizle
                </button>
              )}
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
                className="btn-secondary"
                onClick={() => {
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
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {exercise.pairs.map((pair) => {
                const done = matchedIds.includes(pair.id);
                const active = selectedTr === pair.id;
                return (
                  <button
                    key={`tr-${pair.id}`}
                    type="button"
                    disabled={done || wrongPairFlash || checked}
                    className={`option-tile ${
                      done
                        ? 'correct'
                        : active
                        ? wrongPairFlash
                          ? 'wrong'
                          : 'selected'
                        : ''
                    }`}
                    onClick={() => handlePairClick('tr', pair.id)}
                  >
                    <span>{pair.tr}</span>
                  </button>
                );
              })}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {shuffledEnPairs.map((pair) => {
                const done = matchedIds.includes(pair.id);
                const active = selectedEn === pair.id;
                return (
                  <button
                    key={`en-${pair.id}`}
                    type="button"
                    disabled={done || wrongPairFlash || checked}
                    className={`option-tile ${
                      done
                        ? 'correct'
                        : active
                        ? wrongPairFlash
                          ? 'wrong'
                          : 'selected'
                        : ''
                    }`}
                    onClick={() => handlePairClick('en', pair.id)}
                  >
                    <span>{pair.en}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Reserved Bottom Footer / Feedback Slot */}
      <div className="exercise-footer-slot">
        {checked ? (
          <div
            className="inset-band exercise-feedback-banner motion-enter"
            style={{
              borderLeft: `4px solid ${isCorrect ? 'var(--correct)' : 'var(--wrong)'}`,
              backgroundColor: isCorrect ? 'var(--correct-soft)' : 'var(--wrong-soft)',
            }}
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
              <strong style={{ color: isCorrect ? 'var(--correct-ink)' : 'var(--wrong-ink)' }}>
                {isCorrect ? 'Doğru yanıt!' : `Doğru: ${exercise.correctAnswer}`}
              </strong>
              <button
                type="button"
                className="btn-primary"
                onClick={() =>
                  handleCompleteAction({
                    correct: isCorrect,
                    skipped: false,
                    skill: exercise.skill,
                  })
                }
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
                onClick={() =>
                  handleCompleteAction({
                    correct: false,
                    unknown: true,
                    skill: exercise.skill,
                  })
                }
              >
                <HelpCircle size={16} />
                Bilmiyorum
              </button>
            ) : exercise.kind === 'matching' ? (
              <span className="small-text">
                Tüm eşleşmeleri tamamlayınca açıklama burada açılır.
              </span>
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
