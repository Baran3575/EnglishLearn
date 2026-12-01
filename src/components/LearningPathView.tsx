import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Flame,
  Play,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { CURRICULUM_UNITS } from '../data/curriculumData';
import { tierIndex } from '../engine/memoryEngine';
import { playFeedbackSound, speakEnglish } from '../engine/speechEngine';
import {
  ExerciseItem,
  LearnerState,
  PersonalizedLesson,
  SKILL_LABELS,
} from '../types/learning';
import { ExerciseRunner } from './ExerciseRunner';

interface LearningPathViewProps {
  learner: LearnerState;
  onStartPlacement: () => void;
  onCompleteLesson: (params: {
    lesson: PersonalizedLesson;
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
  const defaultUnitId = useMemo(() => {
    const userTierIdx = learner.placement
      ? tierIndex(learner.placement.tier)
      : 0;
    const match =
      CURRICULUM_UNITS.find((u) => tierIndex(u.tier) >= userTierIdx - 1) ??
      CURRICULUM_UNITS[0];
    return match.id;
  }, [learner.placement]);

  const [selectedUnitId, setSelectedUnitId] = useState<string>(defaultUnitId);
  const [activeLesson, setActiveLesson] = useState<PersonalizedLesson | null>(null);
  const [phase, setPhase] = useState<'teach' | 'practice' | 'done'>('teach');
  const [exerciseIdx, setExerciseIdx] = useState(0);
  const [results, setResults] = useState<
    Array<{ item: ExerciseItem; correct: boolean }>
  >([]);

  const currentUnit =
    CURRICULUM_UNITS.find((u) => u.id === selectedUnitId) ?? CURRICULUM_UNITS[0];
  const prioritySkills = learner.placement?.prioritySkills ?? [];

  const openLesson = (lesson: PersonalizedLesson) => {
    setActiveLesson(lesson);
    setPhase('teach');
    setExerciseIdx(0);
    setResults([]);
  };

  const handleExerciseComplete = (res: {
    correct: boolean;
    skipped?: boolean;
  }) => {
    if (!activeLesson) return;
    const currentItem = activeLesson.exercises[exerciseIdx];
    const nextResults = [
      ...results,
      { item: currentItem, correct: res.skipped ? false : res.correct },
    ];
    setResults(nextResults);

    if (exerciseIdx + 1 < activeLesson.exercises.length) {
      setExerciseIdx(exerciseIdx + 1);
    } else {
      const correctTotal = nextResults.filter((r) => r.correct).length;
      const ratio = correctTotal / nextResults.length;
      const xpEarned = Math.max(
        10,
        Math.round(activeLesson.xpReward * (0.5 + ratio * 0.5))
      );
      playFeedbackSound('complete', learner.soundEnabled);
      onCompleteLesson({
        lesson: activeLesson,
        xpEarned,
        learnedTerms: nextResults.filter((r) => Boolean(r.item.memoryTerm)),
      });
      setPhase('done');
    }
  };

  if (activeLesson) {
    if (phase === 'teach') {
      return (
        <div className="view-fit">
          <div className="stage-panel fill-pane">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setActiveLesson(null)}
              >
                <ArrowLeft size={17} />
                Üniteye Dön
              </button>
              <span className="small-text" style={{ fontWeight: 700 }}>
                Önce Öğren · {SKILL_LABELS[activeLesson.focusSkill]}
              </span>
            </div>

            <div className="scroll-pane" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div>
                <h1 className="h1-hero">{activeLesson.teach.titleTr}</h1>
                <p className="body-text" style={{ marginTop: '0.4rem' }}>
                  {activeLesson.teach.summaryTr}
                </p>
              </div>

              <div
                className="inset-band"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <strong style={{ fontSize: '1.1rem' }}>
                    {activeLesson.teach.keyExpressionEn}
                  </strong>
                  <div className="small-text">{activeLesson.teach.phonetic}</div>
                </div>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => speakEnglish(activeLesson.teach.keyExpressionEn, 0.9)}
                >
                  <Volume2 size={17} />
                  Dinle
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                <strong className="small-text" style={{ color: 'var(--ink)' }}>
                  Örnek Kullanımlar
                </strong>
                {activeLesson.teach.examples.map((ex, i) => (
                  <div key={i} className="inset-band">
                    <div style={{ fontWeight: 700 }}>{ex.en}</div>
                    <div className="small-text">{ex.tr}</div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <button
                type="button"
                className="btn-primary"
                onClick={() => setPhase('practice')}
              >
                <Play size={18} />
                Alıştırmaya Geç
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (phase === 'done') {
      const correctTotal = results.filter((r) => r.correct).length;
      const accuracy = Math.round((correctTotal / results.length) * 100);
      return (
        <div className="view-fit">
          <div className="stage-panel fill-pane">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <h1 className="h1-hero">Ders Tamamlandı</h1>
              <p className="body-text">
                <strong>{activeLesson.titleTr}</strong> dersini %{accuracy} doğruluk ile tamamladın. Öğrendiğin kavramlar FSRS-6 hafıza destene eklendi.
              </p>
            </div>
            <div>
              <button
                type="button"
                className="btn-primary"
                onClick={() => setActiveLesson(null)}
              >
                Üniteye Dön
              </button>
            </div>
          </div>
        </div>
      );
    }

    const currentExercise = activeLesson.exercises[exerciseIdx];
    const progress = Math.round(
      ((exerciseIdx + 1) / activeLesson.exercises.length) * 100
    );

    return (
      <div className="view-fit">
        <div className="stage-panel fill-pane">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setActiveLesson(null)}
              >
                <ArrowLeft size={17} />
                Çık
              </button>
              <span className="small-text tabular" style={{ fontWeight: 700 }}>
                Alıştırma {exerciseIdx + 1} / {activeLesson.exercises.length}
              </span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <ExerciseRunner
            exercise={currentExercise}
            soundEnabled={learner.soundEnabled}
            allowSkipAudio={true}
            allowDontKnow={false}
            onComplete={handleExerciseComplete}
          />
        </div>
      </div>
    );
  }

  const dailyPct = Math.min(
    100,
    Math.round((learner.todayXp / learner.dailyGoalXp) * 100)
  );

  return (
    <div className="view-fit">
      <div className="stage-panel fill-pane">
        {/* Top Unit Header + Daily XP */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem', flexShrink: 0 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.75rem',
            }}
          >
            <div>
              <h1 className="h1-hero">
                {learner.placement
                  ? `${learner.placement.tier} · Kişisel Müfredat`
                  : 'IELTS / TOEFL / CEFR Müfredatı'}
              </h1>
              <p className="small-text">
                {currentUnit.ieltsBand} · {currentUnit.toeflRange}
              </p>
            </div>
            {!learner.placement && (
              <button
                type="button"
                className="btn-primary"
                onClick={onStartPlacement}
              >
                <Sparkles size={17} />
                Seviye Testi
              </button>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 'var(--text-sm)',
                fontWeight: 700,
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <Flame size={15} />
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

          {/* Unit Selector Strip */}
          <div className="nav-segmented" style={{ width: '100%', overflowX: 'auto' }}>
            {CURRICULUM_UNITS.map((unit) => (
              <button
                key={unit.id}
                type="button"
                className={`nav-tab ${unit.id === currentUnit.id ? 'active' : ''}`}
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => setSelectedUnitId(unit.id)}
              >
                {unit.tier}
              </button>
            ))}
          </div>
        </div>

        {/* 5 Personalized Teach-First Lessons inside internal scroll pane */}
        <div className="scroll-pane" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.5rem', flexWrap: 'wrap' }}>
            <h2 className="h2-section">{currentUnit.titleTr}</h2>
            <span className="small-text">{currentUnit.subtitleTr}</span>
          </div>

          <div className="lessons-grid">
            {currentUnit.lessons.map((lesson) => {
              const done = learner.completedLessonIds.includes(lesson.id);
              const isPriority = prioritySkills.includes(lesson.focusSkill);

              return (
                <div
                  key={lesson.id}
                  className={`lesson-row-card ${isPriority ? 'priority' : ''}`}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                    <span className="small-text tabular" style={{ fontWeight: 700, color: isPriority ? 'var(--ink)' : 'var(--ink-muted)' }}>
                      {SKILL_LABELS[lesson.focusSkill]}
                      {isPriority ? ' · Öncelikli' : ''} · +{lesson.xpReward} XP
                    </span>
                    <strong style={{ fontSize: 'var(--text-body)' }}>
                      {lesson.titleTr}
                    </strong>
                  </div>

                  <button
                    type="button"
                    className={done ? 'btn-secondary' : 'btn-primary'}
                    style={{ padding: '0.55rem 0.9rem', fontSize: 'var(--text-sm)' }}
                    onClick={() => openLesson(lesson)}
                  >
                    {done ? (
                      <>
                        <CheckCircle2 size={16} />
                        Tekrar
                      </>
                    ) : (
                      <>
                        <BookOpen size={16} />
                        Öğren
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
