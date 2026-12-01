import React, { useMemo, useState } from 'react';
import { Brain, RotateCw, Volume2 } from 'lucide-react';
import { computeRetrievability, getDueCards } from '../engine/memoryEngine';
import { playFeedbackSound, speakEnglish } from '../engine/speechEngine';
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

  if (!activeCard) {
    return (
      <div className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <h1 className="h1-hero">AURA-SRS Hafıza Desten Henüz Boş</h1>
        <p className="body-text">
          Derslerden birini tamamladığında öğrendiğin kelimeler ve yapılar otomatik olarak akıllı tekrar sistemine eklenir.
        </p>
        <div>
          <button type="button" className="btn-primary" onClick={onGoToPath}>
            Derslere Git
          </button>
        </div>
      </div>
    );
  }

  const retrievabilityPct = Math.round(computeRetrievability(activeCard) * 100);

  const handleGrade = (grade: 1 | 2 | 3 | 4) => {
    playFeedbackSound(grade === 1 ? 'wrong' : 'correct', learner.soundEnabled);
    onReviewCard(activeCard.id, grade);
    setRevealed(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          <span className="small-text tabular" style={{ fontWeight: 700 }}>
            <Brain size={16} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
            Destede {orderedCards.length} kart · {activeCard.tier} · {SKILL_LABELS[activeCard.skill]}
          </span>
          <span className="small-text tabular" style={{ fontWeight: 700, color: 'var(--cobalt)' }}>
            Hatırlama Olasılığı: %{retrievabilityPct}
          </span>
        </div>

        <div
          className="surface-tint"
          style={{
            padding: '2rem 1.5rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: '0.85rem',
          }}
        >
          <h1 className="h1-hero" style={{ marginBottom: 0 }}>
            {activeCard.en}
          </h1>
          <span className="small-text" style={{ fontSize: '1rem' }}>
            {activeCard.phonetic}
          </span>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => speakEnglish(activeCard.en, 0.92)}
          >
            <Volume2 size={18} />
            Telaffuzu Dinle
          </button>

          {revealed ? (
            <div
              style={{
                marginTop: '0.75rem',
                paddingTop: '1rem',
                borderTop: '1px solid var(--border)',
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
              }}
            >
              <strong style={{ fontSize: '1.25rem', color: 'var(--accent)' }}>
                {activeCard.tr}
              </strong>
              <p className="body-text" style={{ margin: '0 auto' }}>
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
              style={{ marginTop: '0.5rem' }}
              onClick={() => setRevealed(true)}
            >
              <RotateCw size={18} />
              Anlamını Göster
            </button>
          )}
        </div>

        {revealed && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <span className="small-text" style={{ fontWeight: 700 }}>
              Ne kadar kolay hatırladın? (AURA-SRS bir sonraki tekrar aralığını hesaplar)
            </span>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
                gap: '0.65rem',
              }}
            >
              <button
                type="button"
                className="option-tile wrong"
                style={{ justifyContent: 'center' }}
                onClick={() => handleGrade(1)}
              >
                Tekrar (Zorlandım)
              </button>
              <button
                type="button"
                className="option-tile"
                style={{ justifyContent: 'center' }}
                onClick={() => handleGrade(2)}
              >
                Zor
              </button>
              <button
                type="button"
                className="option-tile selected"
                style={{ justifyContent: 'center' }}
                onClick={() => handleGrade(3)}
              >
                İyi
              </button>
              <button
                type="button"
                className="option-tile correct"
                style={{ justifyContent: 'center' }}
                onClick={() => handleGrade(4)}
              >
                Çok Kolay
              </button>
            </div>
          </div>
        )}

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '1.25rem',
            paddingTop: '0.5rem',
            borderTop: '1px solid var(--border)',
          }}
        >
          <span className="small-text tabular">
            Stabilite (S): <strong>{activeCard.stabilityDays} gün</strong>
          </span>
          <span className="small-text tabular">
            HLR Yarılanma Ömrü: <strong>{activeCard.halfLifeHours} saat</strong>
          </span>
          <span className="small-text tabular">
            Zorluk (D): <strong>{activeCard.difficulty} / 10</strong>
          </span>
        </div>
      </div>
    </div>
  );
};
