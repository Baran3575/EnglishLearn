import React, { useEffect, useMemo, useState } from 'react';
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
import {
  getTierSpeechRate,
  playFeedbackSound,
  speakEnglish,
  stopActiveRecognition,
  stopSpeech,
} from '../engine/speechEngine';
import {
  ExerciseItem,
  LearnerState,
  MajorCefr,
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

const MAJOR_LEVELS: MajorCefr[] = ['A1', 'A2', 'B1', 'B2', 'C1'];
const SUB_LEVELS: Array<'Low' | 'Mid' | 'High'> = ['Low', 'Mid', 'High'];

export const LearningPathView: React.FC<LearningPathViewProps> = ({
  learner,
  onStartPlacement,
  onCompleteLesson,
}) => {
  const initialMajor = useMemo<MajorCefr>(() => {
    const t = learner.placement?.tier;
    if (!t) return 'A1';
    if (t.startsWith('B1')) return 'B1';
    if (t.startsWith('B2')) return 'B2';
    if (t.startsWith('C1')) return 'C1';
    if (t === 'A2') return 'A2';
    return 'A1';
  }, [learner.placement]);

  const initialSub = useMemo<'Low' | 'Mid' | 'High'>(() => {
    const t = learner.placement?.tier ?? '';
    if (t.endsWith('High')) return 'High';
    if (t.endsWith('Mid')) return 'Mid';
    return 'Low';
  }, [learner.placement]);

  const [majorLevel, setMajorLevel] = useState<MajorCefr>(initialMajor);
  const [subLevel, setSubLevel] = useState<'Low' | 'Mid' | 'High'>(initialSub);
  const [activeLesson, setActiveLesson] = useState<PersonalizedLesson | null>(null);
  const [phase, setPhase] = useState<'teach' | 'practice' | 'done'>('teach');
  const [exerciseIdx, setExerciseIdx] = useState(0);
  const [results, setResults] = useState<
    Array<{ item: ExerciseItem; correct: boolean }>
  >([]);

  const hasSubLevels =
    majorLevel === 'B1' || majorLevel === 'B2' || majorLevel === 'C1';

  const currentUnit = useMemo(() => {
    if (!hasSubLevels) {
      return (
        CURRICULUM_UNITS.find((u) => u.majorLevel === majorLevel) ??
        CURRICULUM_UNITS[0]
      );
    }
    return (
      CURRICULUM_UNITS.find(
        (u) => u.majorLevel === majorLevel && u.subLevel === subLevel
      ) ?? CURRICULUM_UNITS[0]
    );
  }, [hasSubLevels, majorLevel, subLevel]);

  const prioritySkills = learner.placement?.prioritySkills ?? [];

  useEffect(() => {
    stopSpeech();
    stopActiveRecognition();
    return () => {
      stopSpeech();
      stopActiveRecognition();
    };
  }, [activeLesson?.id, phase, exerciseIdx, currentUnit.id]);

  const openLesson = (lesson: PersonalizedLesson) => {
    stopSpeech();
    stopActiveRecognition();
    setActiveLesson(lesson);
    setPhase('teach');
    setExerciseIdx(0);
    setResults([]);
  };

  const handleExerciseComplete = (res: {
    correct: boolean;
    skipped?: boolean;
  }) => {
    stopSpeech();
    stopActiveRecognition();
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
    const unitRate = getTierSpeechRate(currentUnit.tier);

    if (phase === 'teach') {
      return (
        <div className="view-fit">
          <div
            key={`${activeLesson.id}-teach`}
            className="stage-panel fill-pane motion-enter"
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  stopSpeech();
                  stopActiveRecognition();
                  setActiveLesson(null);
                }}
              >
                <ArrowLeft size={16} />
                Üniteye Dön
              </button>
              <span className="small-text" style={{ fontWeight: 700, color: 'var(--ink)' }}>
                {currentUnit.tier} · {SKILL_LABELS[activeLesson.focusSkill]}
              </span>
            </div>

            <div className="scroll-pane" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <div>
                <h1 className="h1-hero">{activeLesson.teach.titleTr}</h1>
                <p className="body-text" style={{ marginTop: '0.3rem', color: 'var(--ink)' }}>
                  {activeLesson.teach.summaryTr}
                </p>
              </div>

              <div
                className="inset-band"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.6rem',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <strong style={{ fontSize: 'var(--text-body)' }}>
                    {activeLesson.teach.keyExpressionEn}
                  </strong>
                  <div className="small-text">{activeLesson.teach.phonetic}</div>
                </div>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => speakEnglish(activeLesson.teach.keyExpressionEn, unitRate)}
                >
                  <Volume2 size={16} />
                  Dinle ({unitRate}x)
                </button>
              </div>

              <div className="inset-band" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <strong className="small-text" style={{ color: 'var(--ink)' }}>
                  Türkçe Karşılık İpucu
                </strong>
                <p className="small-text">{activeLesson.teach.turkishTipTr}</p>
              </div>

              <div
                className="inset-band callout-note"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.25rem',
                }}
              >
                <strong className="small-text" style={{ color: 'var(--ink)' }}>
                  Sık Yapılan Hata
                </strong>
                <p className="small-text">{activeLesson.teach.commonMistakeTr}</p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                <strong className="small-text" style={{ color: 'var(--ink)' }}>
                  Örnekler
                </strong>
                {activeLesson.teach.examples.map((ex, i) => (
                  <div
                    key={i}
                    className="inset-band"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.5rem',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 'var(--text-sm)' }}>{ex.en}</div>
                      <div className="small-text">{ex.tr}</div>
                    </div>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => speakEnglish(ex.en, unitRate)}
                      aria-label="Örneği dinle"
                    >
                      <Volume2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  stopSpeech();
                  stopActiveRecognition();
                  setPhase('practice');
                }}
              >
                <Play size={16} />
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
          <div
            key={`${activeLesson.id}-done`}
            className="stage-panel fill-pane motion-enter"
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <h1 className="h1-hero">Ders Tamamlandı</h1>
              <p className="body-text">
                <strong>{activeLesson.titleTr}</strong> dersini %{accuracy} doğruluk ile bitirdin. Kavramlar FSRS-6 tekrar sistemine eklendi.
              </p>
            </div>
            <div>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  stopSpeech();
                  stopActiveRecognition();
                  setActiveLesson(null);
                }}
              >
                Ünite Yoluna Dön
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
        <div
          key={`${activeLesson.id}-practice`}
          className="stage-panel fill-pane motion-enter"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  stopSpeech();
                  stopActiveRecognition();
                  setActiveLesson(null);
                }}
              >
                <ArrowLeft size={16} />
                Çık
              </button>
              <span className="small-text tabular" style={{ fontWeight: 700 }}>
                {currentUnit.tier} · {exerciseIdx + 1} / {activeLesson.exercises.length}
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
      <div
        key={`unit-${currentUnit.id}`}
        className="stage-panel fill-pane motion-enter"
      >
        {/* Compact Unit & CEFR Selector Header */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', flexShrink: 0 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.5rem',
            }}
          >
            <div>
              <h1 className="h1-hero">{currentUnit.titleTr}</h1>
              <p className="small-text">
                {currentUnit.ieltsBand} · {currentUnit.toeflRange}
              </p>
            </div>
            {!learner.placement && (
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  stopSpeech();
                  stopActiveRecognition();
                  onStartPlacement();
                }}
              >
                <Sparkles size={15} />
                Seviye Testi
              </button>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 'var(--text-sm)',
                fontWeight: 700,
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                <Flame size={14} />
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

          {/* Major CEFR Level Selector (A1..C1) */}
          <div
            className="nav-segmented nav-segmented-block"
            role="group"
            aria-label="CEFR seviye seçici"
          >
            {MAJOR_LEVELS.map((lvl) => (
              <button
                key={lvl}
                type="button"
                className={`nav-tab ${majorLevel === lvl ? 'active' : ''}`}
                aria-pressed={majorLevel === lvl}
                onClick={() => setMajorLevel(lvl)}
              >
                {lvl}
              </button>
            ))}
          </div>

          {/* Sub-level Selector (Low / Mid / High) for B1, B2, C1 */}
          {hasSubLevels && (
            <div
              className="nav-segmented nav-segmented-block"
              role="group"
              aria-label={`${majorLevel} alt seviye seçici`}
            >
              {SUB_LEVELS.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  className={`nav-tab ${subLevel === sub ? 'active' : ''}`}
                  aria-pressed={subLevel === sub}
                  onClick={() => setSubLevel(sub)}
                >
                  {majorLevel} {sub}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Duolingo-style Vertical Scrollable Winding Lesson Path */}
        <div className="duo-path-scroll">
          {currentUnit.lessons.map((lesson, idx) => {
            const done = learner.completedLessonIds.includes(lesson.id);
            const isPriority = prioritySkills.includes(lesson.focusSkill);

            return (
              <div
                key={lesson.id}
                className={`duo-node-row ${isPriority ? 'priority' : ''}`}
              >
                <button
                  type="button"
                  className={`duo-orb-btn ${done ? 'done' : ''}`}
                  onClick={() => openLesson(lesson)}
                  aria-label={`${lesson.titleTr} dersini aç`}
                >
                  {done ? <CheckCircle2 size={21} /> : <BookOpen size={19} />}
                </button>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    className="small-text tabular"
                    style={{
                      fontWeight: 600,
                      color: isPriority ? 'var(--accent)' : 'var(--ink-muted)',
                    }}
                  >
                    {idx + 1}. {SKILL_LABELS[lesson.focusSkill]}
                    {isPriority ? ' · Öncelikli' : ''} · +{lesson.xpReward} XP
                  </div>
                  <strong style={{ fontSize: 'var(--text-body)', fontWeight: 600, display: 'block', marginTop: '0.1rem' }}>
                    {lesson.titleTr}
                  </strong>
                </div>

                <button
                  type="button"
                  className={done ? 'btn-secondary' : 'btn-primary'}
                  style={{ padding: '0.46rem 0.95rem', fontSize: 'var(--text-sm)' }}
                  onClick={() => openLesson(lesson)}
                >
                  {done ? 'Tekrar' : 'Başla'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
