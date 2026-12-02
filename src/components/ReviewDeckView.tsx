import React, { useEffect, useMemo, useState } from 'react';
import { Brain, RotateCw, Volume2 } from 'lucide-react';
import { computeRetrievability, getDueCards } from '../engine/memoryEngine';
import { playFeedbackSound, speakEnglish, stopSpeech } from '../engine/speechEngine';
import { LearnerState, MemoryCard, SKILL_LABELS } from '../types/learning';

interface ReviewDeckViewProps {
  learner: LearnerState;
  onReviewCard: (cardId: string, grade: 1 | 2 | 3 | 4) => void;
  onGoToPath: () => void;
}

export const ReviewDeckView: React.FC<ReviewDeckViewProps> = ({
  learner,
  onReviewCard,
  onGoToPath,
}) => {
  const [revealed, setRevealed] = useState(false);

  const prioritySkills = learner.placement?.prioritySkills ?? [];
  const orderedCards = useMemo<MemoryCard[]>(() => {
    return getDueCards(learner.memoryDeck, prioritySkills);
  }, [learner.memoryDeck, prioritySkills]);

  const activeCard = orderedCards[0];

  useEffect(() => {
    stopSpeech();
    return () => {
      stopSpeech();
    };
  }, [activeCard?.id]);

  if (!activeCard) {
    return (
      <div key="review-empty" className="view-fit motion-enter">
        <div className="stage-panel fill-pane">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <h1 className="h1-hero">FSRS-6 Hafıza Desten Boş</h1>
            <p className="body-text">
              Derslerden birini tamamladığında öğrendiğin kelimeler ve yapılar otomatik olarak FSRS-6 (open-spaced-repetition/srs-benchmark #1) akıllı tekrar sistemine eklenir.
            </p>
          </div>
          <div>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                stopSpeech();
                onGoToPath();
              }}
            >
              Derslere Git
            </button>
          </div>
        </div>
      </div>
    );
  }

  const retrievabilityPct = Math.round(computeRetrievability(activeCard) * 100);

  const handleGrade = (grade: 1 | 2 | 3 | 4) => {
    stopSpeech();
    playFeedbackSound(grade === 1 ? 'wrong' : 'correct', learner.soundEnabled);
    onReviewCard(activeCard.id, grade);
    setRevealed(false);
  };

  return (
    <div key="review-active" className="view-fit motion-enter">
      <div className="stage-panel fill-pane">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.5rem',
            flexShrink: 0,
          }}
        >
          <span className="small-text tabular" style={{ fontWeight: 700, color: 'var(--ink)' }}>
            <Brain size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
            {orderedCards.length} kart · {activeCard.tier} · {SKILL_LABELS[activeCard.skill]}
          </span>
          <span className="small-text tabular" style={{ fontWeight: 700 }}>
            FSRS-6 Hatırlama: %{retrievabilityPct}
          </span>
        </div>

        <div className="inset-band scroll-pane review-card-pane">
          <div key={activeCard.id} className="review-prompt-slot motion-enter">
            <h1 className="h1-hero">{activeCard.en}</h1>
            <span className="small-text">{activeCard.phonetic}</span>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => speakEnglish(activeCard.en, 0.92)}
            >
              <Volume2 size={17} />
              Telaffuzu Dinle
            </button>
          </div>

          <div className="review-reveal-slot">
            {revealed ? (
              <div className="review-meaning motion-enter">
                <strong style={{ fontSize: '1.2rem' }}>{activeCard.tr}</strong>
                <p className="body-text" style={{ margin: '0 auto', color: 'var(--ink)' }}>
                  {activeCard.exampleEn}
                </p>
                <p className="small-text" style={{ margin: '0 auto' }}>
                  {activeCard.exampleTr}
                </p>
              </div>
            ) : (
              <button
                type="button"
                className="btn-primary"
                onClick={() => setRevealed(true)}
              >
                <RotateCw size={17} />
                Anlamını Göster
              </button>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', flexShrink: 0 }}>
          <div className="review-grade-slot">
            {revealed && (
              <div className="review-grade-grid motion-enter">
                <button
                  type="button"
                  className="option-tile wrong"
                  style={{ justifyContent: 'center', padding: '0.65rem' }}
                  onClick={() => handleGrade(1)}
                >
                  Tekrar
                </button>
                <button
                  type="button"
                  className="option-tile"
                  style={{ justifyContent: 'center', padding: '0.65rem' }}
                  onClick={() => handleGrade(2)}
                >
                  Zor
                </button>
                <button
                  type="button"
                  className="option-tile selected"
                  style={{ justifyContent: 'center', padding: '0.65rem' }}
                  onClick={() => handleGrade(3)}
                >
                  İyi
                </button>
                <button
                  type="button"
                  className="option-tile correct"
                  style={{ justifyContent: 'center', padding: '0.65rem' }}
                  onClick={() => handleGrade(4)}
                >
                  Kolay
                </button>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
            <span className="small-text tabular">
              Stabilite (S): <strong>{activeCard.stabilityDays} gün</strong>
            </span>
            <span className="small-text tabular">
              Zorluk (D): <strong>{activeCard.difficulty} / 10</strong>
            </span>
            <span className="small-text tabular">
              Sönümleme (w20): <strong>{activeCard.decay}</strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
