import React from 'react';
import { Award, Flame, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { computeRetrievability } from '../engine/memoryEngine';
import { LearnerState, SKILL_LABELS, SkillKey } from '../types/learning';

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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div>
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
          </div>
          {learner.placement && (
            <div
              className="surface-tint tabular"
              style={{
                fontWeight: 800,
                fontSize: '1.25rem',
                color: 'var(--accent)',
              }}
            >
              {learner.placement.tier}
            </div>
          )}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '0.85rem',
          }}
        >
          <div className="surface-tint">
            <div className="small-text">Toplam XP</div>
            <strong className="tabular" style={{ fontSize: '1.5rem' }}>
              {learner.xp}
            </strong>
          </div>
          <div className="surface-tint">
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
          <div className="surface-tint">
            <div className="small-text">AURA-SRS Ortalama Kalıcılık</div>
            <strong className="tabular" style={{ fontSize: '1.5rem' }}>
              %{avgRetention}
            </strong>
          </div>
          <div className="surface-tint">
            <div className="small-text">Hafıza Kartı Sayısı</div>
            <strong className="tabular" style={{ fontSize: '1.5rem' }}>
              {cards.length}
            </strong>
          </div>
        </div>

        {learner.placement && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <h2 className="h2-section" style={{ fontSize: '1.125rem' }}>
              Beceri Profili ve Öncelikli Odaklar
            </h2>
            {skills.map((s) => {
              const score = learner.placement!.skillScores[s];
              const isPriority = learner.placement!.prioritySkills.includes(s);
              return (
                <div
                  key={s}
                  style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}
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
        )}
      </div>

      {/* Preferences & Algorithm Info */}
      <div className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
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
            Seviye Testini Yenile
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

        <div className="surface-tint">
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
