import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Check,
  FileText,
  Flame,
  Headphones,
  Layers,
  Mic,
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
  SkillKey,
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

function getSkillIcon(skill: SkillKey) {
  switch (skill) {
    case 'vocabulary':
      return <BookOpen size={22} />;
    case 'grammar':
      return <Layers size={22} />;
    case 'listening':
      return <Headphones size={22} />;
    case 'speaking':
      return <Mic size={22} />;
    case 'reading':
      return <FileText size={22} />;
  }
}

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

  const nextLessonId = useMemo(() => {
    const uncompleted = currentUnit.lessons.filter(
      (l) => !learner.completedLessonIds.includes(l.id)
    );
    const priorityNext = uncompleted.find((l) =>
      prioritySkills.includes(l.focusSkill)
    );
    return (
      priorityNext?.id ??
      uncompleted[0]?.id ??
      currentUnit.lessons[0]?.id
    );
  }, [currentUnit.lessons, learner.completedLessonIds, prioritySkills]);

  const completedInUnit = currentUnit.lessons.filter((l) =>
    learner.completedLessonIds.includes(l.id)
  ).length;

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
    const totalSteps = activeLesson.exercises.length + 1;
    const currentStep = phase === 'teach' ? 1 : exerciseIdx + 2;
    const studioProgress =
      phase === 'done' ? 100 : Math.round((currentStep / totalSteps) * 100);

    if (phase === 'teach') {
      return (
        <div className="view-fit">
          <div
            key={`${activeLesson.id}-teach`}
            className="stage-panel fill-pane motion-enter"
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', flexShrink: 0 }}>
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
                  Haritaya Dön
                </button>
                <span className="small-text tabular" style={{ fontWeight: 700, color: 'var(--ink)' }}>
                  Adım 1 / {totalSteps} · {SKILL_LABELS[activeLesson.focusSkill]}
                </span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${studioProgress}%` }} />
              </div>
            </div>

            <div className="scroll-pane" style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
              <div>
                <h1 className="h1-hero">{activeLesson.teach.titleTr}</h1>
                <p className="body-text" style={{ marginTop: '0.25rem', color: 'var(--ink)' }}>
                  {activeLesson.teach.summaryTr}
                </p>
              </div>

              <div className="teach-spotlight">
                <div>
                  <strong style={{ fontSize: '1.05rem', display: 'block' }}>
                    {activeLesson.teach.keyExpressionEn}
                  </strong>
                  <span className="small-text">{activeLesson.teach.phonetic}</span>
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

              <div className="teach-two-col">
                <div className="inset-band" style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                  <strong className="small-text" style={{ color: 'var(--ink)' }}>
                    Türkçe Mantık İpucu
                  </strong>
                  <p className="small-text">{activeLesson.teach.turkishTipTr}</p>
                </div>

                <div className="inset-band" style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                  <strong className="small-text" style={{ color: 'var(--ink)' }}>
                    Dikkat Edilecek Hata
                  </strong>
                  <p className="small-text">{activeLesson.teach.commonMistakeTr}</p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <strong className="small-text" style={{ color: 'var(--ink)' }}>
                  Bağlam Örnekleri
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

            <div style={{ display: 'flex', justifyContent: 'flex-end', flexShrink: 0 }}>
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
                Anladım, Alıştırmaya Geç ({activeLesson.exercises.length} Soru)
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
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--correct-ink)' }}>
                <Award size={26} />
                <span style={{ fontWeight: 800, fontSize: 'var(--text-body)' }}>
                  +{activeLesson.xpReward} XP Kazanıldı
                </span>
              </div>
              <h1 className="h1-hero">{activeLesson.titleTr} Tamamlandı</h1>
              <p className="body-text">
                Doğruluk oranın: <strong>%{accuracy}</strong> ({correctTotal}/{results.length}). Öğrendiğin yapılar FSRS-6 tekrar destene kaydedildi.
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
                Haritaya Dön
              </button>
            </div>
          </div>
        </div>
      );
    }

    const currentExercise = activeLesson.exercises[exerciseIdx];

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
              <span className="small-text tabular" style={{ fontWeight: 700, color: 'var(--ink)' }}>
                {currentUnit.tier} · Alıştırma {exerciseIdx + 1} / {activeLesson.exercises.length}
              </span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${studioProgress}%` }} />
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
        {/* Top Unit Banner & Level Selectors */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flexShrink: 0 }}>
          <div className="unit-banner">
            <div>
              <h1 className="h1-hero">{currentUnit.titleTr}</h1>
              <p className="small-text">
                {currentUnit.ieltsBand} · {currentUnit.toeflRange} · {completedInUnit}/5 Ders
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

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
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

          <div className="nav-segmented" style={{ width: '100%' }}>
            {MAJOR_LEVELS.map((lvl) => (
              <button
                key={lvl}
                type="button"
                className={`nav-tab ${majorLevel === lvl ? 'active' : ''}`}
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => setMajorLevel(lvl)}
              >
                {lvl}
              </button>
            ))}
          </div>

          {hasSubLevels && (
            <div className="nav-segmented" style={{ width: '100%' }}>
              {SUB_LEVELS.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  className={`nav-tab ${subLevel === sub ? 'active' : ''}`}
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={() => setSubLevel(sub)}
                >
                  {majorLevel} {sub}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Duolingo-style Winding SVG Map */}
        <div className="duo-map-viewport">
          <div className="duo-map-canvas">
            <svg
              className="duo-map-svg"
              viewBox="0 0 420 520"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M 210 42 C 315 100, 315 155, 210 215 C 105 275, 105 335, 210 395 C 280 435, 260 475, 210 495"
                fill="none"
                stroke="var(--border-strong)"
                strokeWidth="4"
                strokeDasharray="8 8"
                strokeLinecap="round"
              />
            </svg>

            {currentUnit.lessons.map((lesson, idx) => {
              const done = learner.completedLessonIds.includes(lesson.id);
              const isNext = lesson.id === nextLessonId;
              const isPriority = prioritySkills.includes(lesson.focusSkill);
              const alignClass =
                idx === 1
                  ? 'align-right'
                  : idx === 3
                  ? 'align-left'
                  : 'align-center';

              return (
                <div key={lesson.id} className={`duo-map-step ${alignClass}`}>
                  <button
                    type="button"
                    className={`map-orb ${done ? 'done' : ''} ${
                      isNext ? 'active' : ''
                    } ${isPriority ? 'priority' : ''}`}
                    onClick={() => openLesson(lesson)}
                    aria-label={`${lesson.titleTr} dersini başlat`}
                  >
                    {done ? <Check size={24} /> : getSkillIcon(lesson.focusSkill)}
                  </button>

                  <div
                    className="map-node-label"
                    role="button"
                    tabIndex={0}
                    onClick={() => openLesson(lesson)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openLesson(lesson);
                      }
                    }}
                  >
                    <div
                      className="small-text tabular"
                      style={{
                        fontWeight: 700,
                        color: isNext ? 'var(--accent)' : 'var(--ink-muted)',
                      }}
                    >
                      {idx + 1}. {SKILL_LABELS[lesson.focusSkill]}
                      {isPriority ? ' · Öncelik' : ''}
                    </div>
                    <strong style={{ fontSize: 'var(--text-sm)', display: 'block' }}>
                      {lesson.titleTr}
                    </strong>
                    <span className="small-text tabular">
                      {lesson.exercises.length} alıştırma · +{lesson.xpReward} XP
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
