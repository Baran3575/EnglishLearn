import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Mic,
  RotateCcw,
  SkipForward,
  Volume2,
  X,
} from 'lucide-react';
import { ExerciseItem, MatchingPair } from '../types/learning';
import {
  createSpeechRecognizer,
  isSpeechRecognitionSupported,
  playFeedbackSound,
  scorePronunciationMatch,
  speakEnglish,
} from '../engine/speechEngine';

interface ExerciseRunnerProps {
  exercise: ExerciseItem;
  soundEnabled: boolean;
  allowSkipAudio?: boolean;
  onComplete: (result: {
    correct: boolean;
    skipped?: boolean;
    skill: ExerciseItem['skill'];
  }) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export const ExerciseRunner: React.FC<ExerciseRunnerProps> = ({
  exercise,
  soundEnabled,
  allowSkipAudio = true,
  onComplete,
}) => {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [selectedWordIndices, setSelectedWordIndices] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const [isListeningMic, setIsListeningMic] = useState(false);
  const [spokenText, setSpokenText] = useState('');
  const [pronunciationScore, setPronunciationScore] = useState<number | null>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);

  const [selectedTr, setSelectedTr] = useState<string | null>(null);
  const [selectedEn, setSelectedEn] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongPairFlash, setWrongPairFlash] = useState(false);

  const [isSpeakingAudio, setIsSpeakingAudio] = useState(false);

  const shuffledEnPairs = useMemo<MatchingPair[]>(() => {
    if (!exercise.pairs) return [];
    return [...exercise.pairs].sort((a, b) => a.en.localeCompare(b.en));
  }, [exercise.pairs]);

  useEffect(() => {
    setSelectedOption(null);
    setSelectedWordIndices([]);
    setChecked(false);
    setIsCorrect(false);
    setIsListeningMic(false);
    setSpokenText('');
    setPronunciationScore(null);
    setSpeechError(null);
    setSelectedTr(null);
    setSelectedEn(null);
    setMatchedIds([]);
    setWrongPairFlash(false);
  }, [exercise.id]);

  const handlePlayAudio = (rate = 0.96) => {
    if (!exercise.audioText) return;
    setIsSpeakingAudio(true);
    speakEnglish(exercise.audioText, rate, () => setIsSpeakingAudio(false));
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
    let ok = false;
    if (exercise.kind === 'word_bank') {
      ok =
        builtSentence.trim().toLowerCase() ===
        exercise.correctAnswer.trim().toLowerCase();
    } else if (exercise.kind === 'speaking') {
      ok = (pronunciationScore ?? 0) >= 62;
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
    setSpeechError(null);
    if (!isSpeechRecognitionSupported()) {
      setSpeechError(
        'Bu cihazda otomatik mikrofon tanıma desteklenmiyor. Cümleyi dinleyip sesli tekrar ettikten sonra manuel onayı kullanabilir veya atlayabilirsin.'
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
        setSpeechError(
          err === 'not-allowed'
            ? 'Mikrofon izni verilmedi. İzin verebilir veya bu adımı atlayabilirsin.'
            : 'Ses algılanamadı. Tekrar deneyebilir veya atlayabilirsin.'
        );
      },
      onEnd: () => {
        setIsListeningMic(false);
      },
    });
    if (recognizer) {
      setIsListeningMic(true);
      recognizer.start();
    }
  };

  const handlePairClick = (side: 'tr' | 'en', id: string) => {
    if (matchedIds.includes(id) || checked) return;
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
        setWrongPairFlash(true);
        playFeedbackSound('wrong', soundEnabled);
        setTimeout(() => {
          setSelectedTr(null);
          setSelectedEn(null);
          setWrongPairFlash(false);
        }, 420);
      }
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
      <div>
        <h2 className="h2-section" style={{ marginBottom: '0.45rem' }}>
          {exercise.promptTr}
        </h2>
        {exercise.promptEn && (
          <div
            className="inset-band"
            style={{
              marginTop: '0.85rem',
              fontSize: '1.125rem',
              fontWeight: 700,
              color: 'var(--ink)',
            }}
          >
            {exercise.promptEn}
          </div>
        )}
        {exercise.passageEn && (
          <div
            className="inset-band"
            style={{
              marginTop: '0.85rem',
              fontSize: '1rem',
              lineHeight: 1.65,
              color: 'var(--ink)',
              borderLeft: '4px solid var(--cobalt)',
            }}
          >
            {exercise.passageEn}
          </div>
        )}
      </div>

      {/* Audio controls with live waveform */}
      {(exercise.kind === 'listening' || exercise.kind === 'speaking') &&
        exercise.audioText && (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '0.75rem',
            }}
          >
            <button
              type="button"
              className="btn-secondary"
              onClick={() => handlePlayAudio(0.96)}
              aria-label="Sesi normal hızda dinle"
            >
              <Volume2 size={20} />
              <span className={`waveform-bars ${isSpeakingAudio ? 'active' : ''}`}>
                <span className="waveform-bar" />
                <span className="waveform-bar" />
                <span className="waveform-bar" />
                <span className="waveform-bar" />
              </span>
              {isSpeakingAudio ? 'Okunuyor' : 'Dinle'}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => handlePlayAudio(0.68)}
              aria-label="Sesi yavaş hızda dinle"
            >
              Yavaş (0.7x)
            </button>
            {allowSkipAudio && !checked && (
              <button
                type="button"
                className="btn-ghost"
                onClick={() =>
                  onComplete({
                    correct: false,
                    skipped: true,
                    skill: exercise.skill,
                  })
                }
              >
                <SkipForward size={16} />
                {exercise.kind === 'listening'
                  ? 'Şu an dinleyemiyorum (Atla)'
                  : 'Şu an konuşamıyorum (Atla)'}
              </button>
            )}
          </div>
        )}

      {/* Multiple choice / Cloze / Listening / Reading options */}
      {(exercise.kind === 'multiple_choice' ||
        exercise.kind === 'cloze' ||
        exercise.kind === 'listening' ||
        exercise.kind === 'reading') &&
        exercise.options && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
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
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                    <span className="option-index">{OPTION_LETTERS[idx] ?? idx + 1}</span>
                    <span>{opt}</span>
                  </span>
                  {checked && opt === exercise.correctAnswer && (
                    <Check size={20} color="var(--accent)" />
                  )}
                  {checked && isSelected && opt !== exercise.correctAnswer && (
                    <X size={20} color="var(--danger)" />
                  )}
                </button>
              );
            })}
          </div>
        )}

      {/* Word Bank */}
      {exercise.kind === 'word_bank' && exercise.wordBank && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div
            className="inset-band"
            style={{
              minHeight: '72px',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.55rem',
              alignItems: 'center',
              border: '2px dashed var(--border)',
            }}
          >
            {selectedWordIndices.length === 0 ? (
              <span className="small-text">
                Cümleyi oluşturmak için aşağıdaki kelimelere sırayla dokun.
              </span>
            ) : (
              selectedWordIndices.map((idx, pos) => (
                <button
                  key={`${idx}-${pos}`}
                  type="button"
                  disabled={checked}
                  className="word-chip"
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

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
            {exercise.wordBank.map((word, idx) => {
              const used = selectedWordIndices.includes(idx);
              return (
                <button
                  key={`${word}-${idx}`}
                  type="button"
                  disabled={used || checked}
                  className="word-chip"
                  onClick={() =>
                    setSelectedWordIndices((prev) => [...prev, idx])
                  }
                >
                  {word}
                </button>
              );
            })}
            {!checked && selectedWordIndices.length > 0 && (
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setSelectedWordIndices([])}
              >
                <RotateCcw size={16} />
                Temizle
              </button>
            )}
          </div>
        </div>
      )}

      {/* Speaking */}
      {exercise.kind === 'speaking' && (
        <div
          className="inset-band"
          style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
            <button
              type="button"
              disabled={checked || isListeningMic}
              className="btn-primary"
              onClick={handleStartMic}
            >
              <Mic size={20} />
              <span className={`waveform-bars ${isListeningMic ? 'active' : ''}`}>
                <span className="waveform-bar" />
                <span className="waveform-bar" />
                <span className="waveform-bar" />
                <span className="waveform-bar" />
              </span>
              {isListeningMic ? 'Dinleniyor, konuş' : 'Mikrofona Konuş'}
            </button>

            {!checked && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setSpokenText(exercise.correctAnswer);
                  setPronunciationScore(88);
                }}
              >
                Sesli Tekrar Ettim
              </button>
            )}
          </div>

          {spokenText && (
            <div className="tabular" style={{ fontSize: 'var(--text-sm)' }}>
              Algılanan: <strong>{spokenText}</strong> · Eşleşme:{' '}
              <strong>%{pronunciationScore}</strong>
            </div>
          )}

          {speechError && (
            <p className="small-text" style={{ color: 'var(--amber)' }}>
              {speechError}
            </p>
          )}
        </div>
      )}

      {/* Matching Pairs */}
      {exercise.kind === 'matching' && exercise.pairs && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {exercise.pairs.map((pair) => {
              const done = matchedIds.includes(pair.id);
              const active = selectedTr === pair.id;
              return (
                <button
                  key={`tr-${pair.id}`}
                  type="button"
                  disabled={done}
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {shuffledEnPairs.map((pair) => {
              const done = matchedIds.includes(pair.id);
              const active = selectedEn === pair.id;
              return (
                <button
                  key={`en-${pair.id}`}
                  type="button"
                  disabled={done}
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

      {/* Feedback Banner & Action */}
      {checked ? (
        <div
          className="inset-band"
          style={{
            borderLeft: `5px solid ${isCorrect ? 'var(--accent)' : 'var(--danger)'}`,
            backgroundColor: isCorrect ? 'var(--accent-soft)' : 'var(--danger-soft)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.65rem',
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
            <strong style={{ color: isCorrect ? 'var(--accent)' : 'var(--danger)' }}>
              {isCorrect ? 'Harika, doğru yanıt!' : `Doğru yanıt: ${exercise.correctAnswer}`}
            </strong>
            <button
              type="button"
              className="btn-primary"
              onClick={() =>
                onComplete({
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
        exercise.kind !== 'matching' && (
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              disabled={!canCheck}
              className="btn-primary"
              onClick={handleCheck}
            >
              Kontrol Et
            </button>
          </div>
        )
      )}
    </div>
  );
};
