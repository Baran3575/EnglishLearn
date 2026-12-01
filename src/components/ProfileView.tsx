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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      <div
        className="stage-panel"
        style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}
      >
        <div className="editorial-split">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <h1 className="h1-hero">
              {learner.placement
                ? learner.placement.profileTitle
                : 'Kişisel Öğrenme Profilin'}
            </h1>
            <p className="body-text">
              {learner.placement
                ? learner.placement.profileSummary
                : 'Seviye belirleme testini tamamladığında burada sana özel güçlendirme profili oluşturulur.'}
            </p>
            {learner.placement && (
              <div
                className="inset-band tabular"
                style={{
                  width: 'fit-content',
                  fontWeight: 800,
                  fontSize: '1.15rem',
                  color: 'var(--accent)',
                  marginTop: '0.35rem',
                }}
              >
                Aktif Düzey: {learner.placement.tier}
              </div>
            )}
          </div>

          {learner.placement && (
            <div className="inset-band">
              <SkillRadarChart skillScores={learner.placement.skillScores} />
            </div>
          )}
        </div>

        <div className="metrics-strip">
          <div className="inset-band">
            <div className="small-text">Toplam XP</div>
            <strong className="tabular" style={{ fontSize: '1.5rem' }}>
              {learner.xp}
            </strong>
          </div>
          <div className="inset-band">
            <div className="small-text">Günlük Seri</div>
            <strong
              className="tabular"
              style={{
                fontSize: '1.5rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
              }}
            >
              <Flame size={20} color="var(--amber)" />
              {learner.streakDays} gün
            </strong>
          </div>
          <div className="inset-band">
            <div className="small-text">AURA-SRS Kalıcılık</div>
            <strong className="tabular" style={{ fontSize: '1.5rem' }}>
              %{avgRetention}
            </strong>
          </div>
          <div className="inset-band">
            <div className="small-text">Hafıza Kartı</div>
            <strong className="tabular" style={{ fontSize: '1.5rem' }}>
              {cards.length}
            </strong>
          </div>
        </div>

        {learner.placement && (
          <>
            <div className="hairline-divider" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              <h2 className="h2-section" style={{ fontSize: '1.15rem' }}>
                Beceri Profili ve Öncelikli Odaklar
              </h2>
              {skills.map((s) => {
                const score = learner.placement!.skillScores[s];
                const isPriority = learner.placement!.prioritySkills.includes(s);
                return (
                  <div
                    key={s}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.3rem',
                    }}
                  >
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
                        {isPriority ? ' (Öncelikli Odak)' : ''}
                      </span>
                      <span className="tabular">
                        {score < 0 ? 'Atlandı' : `%${score}`}
                      </span>
                    </div>
                    <div className="progress-track" style={{ height: '9px' }}>
                      <div
                        className="progress-fill"
                        style={{
                          width: `${score < 0 ? 0 : score}%`,
                          backgroundColor: isPriority
                            ? 'var(--amber)'
                            : 'var(--accent)',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {learner.placementHistory.length > 0 && (
          <>
            <div className="hairline-divider" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <h2 className="h2-section" style={{ fontSize: '1.15rem' }}>
                Seviye Belirleme Geçmişi
              </h2>
              {learner.placementHistory.slice(0, 5).map((item, i) => (
                <div
                  key={`${item.completedAt}-${i}`}
                  className="inset-band"
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '0.5rem',
                  }}
                >
                  <strong>{item.tier}</strong>
                  <span className="small-text tabular">
                    Skor: %{item.overallScore} ·{' '}
                    {new Date(item.completedAt).toLocaleDateString('tr-TR')}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <div
        className="stage-panel"
        style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}
      >
        <h2 className="h2-section">Çalışma Tercihleri</h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <span className="small-text" style={{ fontWeight: 700 }}>
            Günlük XP Hedefi
          </span>
          <div className="nav-segmented" style={{ width: 'fit-content' }}>
            {[30, 60, 100].map((goal) => (
              <button
                key={goal}
                type="button"
                className={`nav-tab tabular ${
                  learner.dailyGoalXp === goal ? 'active' : ''
                }`}
                onClick={() => onChangeDailyGoal(goal)}
              >
                {goal} XP
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
          <button
            type="button"
            className="btn-secondary"
            onClick={onToggleSound}
          >
            {learner.soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
            {learner.soundEnabled ? 'Ses Efektleri Açık' : 'Ses Efektleri Kapalı'}
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={onRetakePlacement}
          >
            <Award size={18} />
            Yeni Sorularla Seviye Testi
          </button>
          <button
            type="button"
            className="btn-ghost"
            style={{ color: 'var(--danger)' }}
            onClick={onResetAll}
          >
            <RotateCcw size={16} />
            Tüm İlerlemeyi Sıfırla
          </button>
        </div>

        <div className="inset-band">
          <strong style={{ fontSize: 'var(--text-sm)' }}>
            Neden AURA-SRS (FSRS + HLR Hibrit)?
          </strong>
          <p className="small-text" style={{ marginTop: '0.35rem' }}>
            Standart HLR algoritması tüm kelimelere aynı unutma eğrisini uygular. PeraLing ise her kartın Zorluk (D) ve Stabilite (S) değerini senin zayıf beceri profilinle birleştirerek özellikle telaffuz ve kelime eksiklerini daha sık ve doğru anda karşına çıkarır.
          </p>
        </div>
      </div>
    </div>
  );
};
