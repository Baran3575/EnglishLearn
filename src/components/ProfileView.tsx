import React from 'react';
import { Award, Flame, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { computeRetrievability } from '../engine/memoryEngine';
import { LearnerState, SKILL_LABELS, SkillKey } from '../types/learning';
import { SkillRadarChart } from './SkillRadarChart';

interface ProfileViewProps {
  learner: LearnerState;
  onChangeDailyGoal: (xp: number) => void;
  onToggleSound: () => void;
  onRetakePlacement: () => void;
  onResetAll: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  learner,
  onChangeDailyGoal,
  onToggleSound,
  onRetakePlacement,
  onResetAll,
}) => {
  const cards = Object.values(learner.memoryDeck);
  const avgRetention =
    cards.length > 0
      ? Math.round(
          (cards.reduce((acc, c) => acc + computeRetrievability(c), 0) /
            cards.length) *
            100
        )
      : 100;

  const skills: SkillKey[] = [
    'vocabulary',
    'grammar',
    'listening',
    'speaking',
    'reading',
  ];

  return (
    <div className="view-fit">
      <div className="stage-panel fill-pane">
        <div className="scroll-pane" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="editorial-split">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <h1 className="h1-hero">
                {learner.placement
                  ? learner.placement.profileTitle
                  : 'Kişisel Öğrenme Profilin'}
              </h1>
              <p className="small-text" style={{ color: 'var(--ink)' }}>
                {learner.placement
                  ? learner.placement.profileSummary
                  : 'Seviye belirleme testini tamamladığında burada sana özel IELTS/TOEFL/CEFR profili oluşturulur.'}
              </p>
              {learner.placement && (
                <div className="inset-band tabular small-text" style={{ width: 'fit-content', fontWeight: 700, color: 'var(--ink)' }}>
                  {learner.placement.tier} · IELTS {learner.placement.ieltsEstimate} · TOEFL {learner.placement.toeflEstimate}
                </div>
              )}
            </div>

            {learner.placement && (
              <div className="inset-band" style={{ padding: '0.65rem' }}>
                <SkillRadarChart skillScores={learner.placement.skillScores} />
              </div>
            )}
          </div>

          <div className="metrics-strip">
            <div className="inset-band">
              <div className="small-text">Toplam XP</div>
              <strong className="metric-value tabular">{learner.xp}</strong>
            </div>
            <div className="inset-band">
              <div className="small-text">Günlük Seri</div>
              <strong className="metric-value tabular">
                <Flame size={16} />
                {learner.streakDays} gün
              </strong>
            </div>
            <div className="inset-band">
              <div className="small-text">FSRS-6 Kalıcılık</div>
              <strong className="metric-value tabular">%{avgRetention}</strong>
            </div>
            <div className="inset-band">
              <div className="small-text">Hafıza Kartı</div>
              <strong className="metric-value tabular">{cards.length}</strong>
            </div>
          </div>

          {learner.placement && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {skills.map((s) => {
                const score = learner.placement!.skillScores[s];
                const isPriority = learner.placement!.prioritySkills.includes(s);
                return (
                  <div key={s} style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: 'var(--text-sm)',
                        fontWeight: 600,
                      }}
                    >
                      <span>
                        {SKILL_LABELS[s]}
                        {isPriority ? ' (Öncelikli)' : ''}
                      </span>
                      <span className="tabular">{score < 0 ? 'Atlandı' : `%${score}`}</span>
                    </div>
                    <div className="progress-track" style={{ height: '7px' }}>
                      <div
                        className="progress-fill"
                        style={{ width: `${score < 0 ? 0 : score}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="hairline-divider" />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <span className="small-text" style={{ fontWeight: 700, color: 'var(--ink)' }}>
              Günlük XP Hedefi
            </span>
            <div
              className="nav-segmented xp-goal-selector"
              role="group"
              aria-label="Günlük XP hedefi"
            >
              {[30, 60, 100].map((goal) => (
                <button
                  key={goal}
                  type="button"
                  className={`nav-tab tabular ${learner.dailyGoalXp === goal ? 'active' : ''}`}
                  aria-pressed={learner.dailyGoalXp === goal}
                  onClick={() => onChangeDailyGoal(goal)}
                >
                  {goal} XP
                </button>
              ))}
            </div>
          </div>

          <div className="inset-band">
            <strong className="small-text" style={{ color: 'var(--ink)' }}>
              Algoritma: FSRS-6 (open-spaced-repetition/srs-benchmark #1)
            </strong>
            <p className="small-text" style={{ marginTop: '0.25rem' }}>
              Duolingo HLR üstel sönümleme modelinin aksine FSRS-6, güç yasası unutma eğrisi, aynı gün içi bellek pekiştirmesi ve zayıf beceri ağırlıklandırması kullanarak Log Loss ve RMSE metriklerinde en yüksek kalıcılık doğruluğunu sağlar.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', flexShrink: 0 }}>
          <button type="button" className="btn-secondary" onClick={onToggleSound}>
            {learner.soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            {learner.soundEnabled ? 'Ses Açık' : 'Ses Kapalı'}
          </button>
          <button type="button" className="btn-secondary" onClick={onRetakePlacement}>
            <Award size={16} />
            Yeni Sorularla Test
          </button>
          <button
            type="button"
            className="btn-ghost btn-ghost-danger"
            onClick={onResetAll}
          >
            <RotateCcw size={15} />
            Sıfırla
          </button>
        </div>
      </div>
    </div>
  );
};
