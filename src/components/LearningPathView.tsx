import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Flame, Play, Sparkles } from 'lucide-react';
import { CURRICULUM_UNITS } from '../data/curriculumData';
import { tierIndex } from '../engine/memoryEngine';
import { playFeedbackSound } from '../engine/speechEngine';
import {
  ExerciseItem,
  LearnerState,
  LessonUnit,
  SKILL_LABELS,
} from '../types/learning';
import { ExerciseRunner } from './ExerciseRunner';

interface LearningPathViewProps {
  learner: LearnerState;
  onStartPlacement: () => void;
  onCompleteLesson: (params: {
    unit: LessonUnit;
    xpEarned: number;
    learnedTerms: Array<{
      item: ExerciseItem;
      correct: boolean;
    }>;
  }) => void;
}

export const LearningPathView: React.FC<LearningPathViewProps> = ({
  learner,
  onStartPlacement,
  onCompleteLesson,
}) => {
  const [activeUnit, setActiveUnit] = useState<LessonUnit | null>(null);
  const [exerciseIdx, setExerciseIdx] = useState(0);
  const [results, setResults] = useState<
    Array<{ item: ExerciseItem; correct: boolean }>
  >([]);
  const [lessonDone, setLessonDone] = useState(false);

  const recommendedUnitId = useMemo(() => {
    const userTierIdx = learner.placement
      ? tierIndex(learner.placement.tier)
      : 0;
    const prioritySkills = learner.placement?.prioritySkills ?? [];

    const uncompleted = CURRICULUM_UNITS.filter(
      (u) => !learner.completedLessonIds.includes(u.id)
    );
    const pool = uncompleted.length > 0 ? uncompleted : CURRICULUM_UNITS;

    return (
      pool.find(
        (u) =>
          tierIndex(u.tier) >= userTierIdx - 1 &&
          prioritySkills.includes(u.focusSkill)
      )?.id ??
      pool.find((u) => tierIndex(u.tier) >= userTierIdx - 1)?.id ??
      pool[0]?.id
    );
  }, [learner.completedLessonIds, learner.placement]);

  const startUnit = (unit: LessonUnit) => {
    setActiveUnit(unit);
    setExerciseIdx(0);
    setResults([]);
    setLessonDone(false);
  };

  const handleExerciseComplete = (res: {
    correct: boolean;
    skipped?: boolean;
  }) => {
    if (!activeUnit) return;
    const currentItem = activeUnit.exercises[exerciseIdx];
    const nextResults = [
      ...results,
      { item: currentItem, correct: res.skipped ? false : res.correct },
    ];
    setResults(nextResults);

    if (exerciseIdx + 1 < activeUnit.exercises.length) {
      setExerciseIdx(exerciseIdx + 1);
    } else {
      const correctTotal = nextResults.filter((r) => r.correct).length;
      const ratio = correctTotal / nextResults.length;
      const xpEarned = Math.max(
        10,
        Math.round(activeUnit.xpReward * (0.5 + ratio * 0.5))
      );
      playFeedbackSound('complete', learner.soundEnabled);
      onCompleteLesson({
        unit: activeUnit,
        xpEarned,
        learnedTerms: nextResults.filter((r) => Boolean(r.item.memoryTerm)),
      });
      setLessonDone(true);
    }
  };

  if (activeUnit) {
    if (lessonDone) {
      const correctTotal = results.filter((r) => r.correct).length;
      const accuracy = Math.round((correctTotal / results.length) * 100);
      return (
        <div
          className="stage-panel"
          style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}
        >
          <h1 className="h1-hero" style={{ color: 'var(--accent)' }}>
            Ders Tamamlandı
          </h1>
          <p className="body-text">
            <strong>{activeUnit.titleTr}</strong> ünitesini %{accuracy} doğruluk ile bitirdin. Öğrendiğin yapılar AURA-SRS hafıza destene eklendi.
          </p>
          <div>
            <button
              type="button"
              className="btn-primary"
              onClick={() => setActiveUnit(null)}
            >
              Öğrenme Yoluna Dön
            </button>
          </div>
        </div>
      );
    }

    const currentExercise = activeUnit.exercises[exerciseIdx];
    const progress = Math.round(
      ((exerciseIdx + 1) / activeUnit.exercises.length) * 100
    );

    return (
      <div
        className="stage-panel"
        style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <button
            type="button"
            className="btn-ghost"
            onClick={() => setActiveUnit(null)}
          >
            <ArrowLeft size={18} />
            Dersi Bırak
          </button>
          <span className="small-text tabular" style={{ fontWeight: 700 }}>
            {activeUnit.tier} · {exerciseIdx + 1} / {activeUnit.exercises.length}
          </span>
        </div>

        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>

        <ExerciseRunner
          exercise={currentExercise}
          soundEnabled={learner.soundEnabled}
          allowSkipAudio={true}
          onComplete={handleExerciseComplete}
        />
      </div>
    );
  }

  const dailyPct = Math.min(
    100,
    Math.round((learner.todayXp / learner.dailyGoalXp) * 100)
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      <div
        className="stage-panel"
        style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div>
            <h1 className="h1-hero">
              {learner.placement
                ? `${learner.placement.tier} Öğrenme Yolun`
                : 'İngilizce Öğrenme Stüdyon'}
            </h1>
            <p className="body-text">
              {learner.placement
                ? learner.placement.profileTitle
                : 'Seviyeni belirleyerek sana özel ders sırasını ve hafıza algoritmasını başlat.'}
            </p>
          </div>
          {!learner.placement && (
            <button
              type="button"
              className="btn-primary"
              onClick={onStartPlacement}
            >
              <Sparkles size={18} />
              Seviye Testini Başlat
            </button>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 'var(--text-sm)',
              fontWeight: 700,
            }}
          >
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
              }}
            >
              <Flame size={16} color="var(--amber)" />
              Günlük Hedef
            </span>
            <span className="tabular">
              {learner.todayXp} / {learner.dailyGoalXp} XP
            </span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${dailyPct}%` }} />
          </div>
        </div>
      </div>

      {/* Duolingo-style Winding Stepped Path */}
      <div className="winding-path">
        {CURRICULUM_UNITS.map((unit, idx) => {
          const isCompleted = learner.completedLessonIds.includes(unit.id);
          const isRecommended = unit.id === recommendedUnitId;
          const offsetClass =
            idx % 3 === 1
              ? 'offset-right'
              : idx % 3 === 2
              ? 'offset-left'
              : '';

          return (
            <div
              key={unit.id}
              className={`path-step-row ${offsetClass} ${
                isRecommended ? 'recommended' : ''
              } ${isCompleted ? 'completed' : ''}`}
            >
              <button
                type="button"
                className="path-orb"
                onClick={() => startUnit(unit)}
                aria-label={`${unit.titleTr} dersini başlat`}
              >
                {isCompleted ? <CheckCircle2 size={28} /> : <Play size={26} />}
              </button>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '1rem',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <span
                    className="small-text tabular"
                    style={{
                      fontWeight: 700,
                      color: isRecommended
                        ? 'var(--accent)'
                        : isCompleted
                        ? 'var(--cobalt)'
                        : 'var(--ink-muted)',
                    }}
                  >
                    {unit.tier} · {SKILL_LABELS[unit.focusSkill]} · +{unit.xpReward} XP
                  </span>
                  <h2 className="h2-section" style={{ marginBottom: 0 }}>
                    {unit.titleTr}
                  </h2>
                  <p className="body-text">{unit.subtitleTr}</p>
                </div>

                <button
                  type="button"
                  className={isRecommended ? 'btn-primary' : 'btn-secondary'}
                  onClick={() => startUnit(unit)}
                >
                  {isCompleted
                    ? 'Tekrar Et'
                    : isRecommended
                    ? 'Şimdi Başla'
                    : 'Dersi Aç'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
