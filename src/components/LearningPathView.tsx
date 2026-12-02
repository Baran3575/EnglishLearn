import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  Compass,
  FileText,
  Flame,
  Headphones,
  Layers,
  Map as MapIcon,
  Mic,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  Trophy,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import { CURRICULUM_UNITS } from '../data/curriculumData';
import {
  getTierSpeechRate,
  playFeedbackSound,
  speakEnglish,
} from '../engine/speechEngine';
import {
  ExerciseItem,
  LearnerState,
  LessonUnit,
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
type SubFilter = 'ALL' | 'Low' | 'Mid' | 'High';
const SUB_FILTERS: Array<{ key: SubFilter; label: string }> = [
  { key: 'ALL', label: 'Tümü' },
  { key: 'Low', label: 'Low' },
  { key: 'Mid', label: 'Mid' },
  { key: 'High', label: 'High' },
];

const SHORT_SKILL_LABELS: Record<SkillKey, string> = {
  vocabulary: 'Kelime',
  grammar: 'Dilbilgisi',
  listening: 'Dinleme',
  speaking: 'Konuşma',
  reading: 'Okuma',
};

function renderSkillIcon(skill: SkillKey, size = 22): React.ReactNode {
  switch (skill) {
    case 'vocabulary':
      return <BookOpen size={size} />;
    case 'grammar':
      return <Layers size={size} />;
    case 'listening':
      return <Headphones size={size} />;
    case 'speaking':
      return <Mic size={size} />;
    case 'reading':
      return <FileText size={size} />;
  }
}

function getLessonWaveFactor(idx: number, totalLessons: number, polarity: number): number {
  const wave4 = [0, -0.92, 0.18, 0.92];
  const wave5 = [0, -0.92, 0.08, 0.92, -0.4];
  const base =
    totalLessons === 4
      ? wave4[idx] ?? 0
      : totalLessons === 5
      ? wave5[idx] ?? 0
      : Math.sin(idx * 1.4) * 0.9;
  return base * polarity;
}

function getOffsetTopWithin(el: HTMLElement | null, ancestor: HTMLElement | null): number {
  if (!el || !ancestor) return 0;
  let y = el.offsetHeight / 2;
  let cur: HTMLElement | null = el;
  while (cur && cur !== ancestor) {
    y += cur.offsetTop;
    cur = cur.offsetParent as HTMLElement | null;
  }
  return y;
}

function cleanUnitHeading(titleTr: string, tier: string): string {
  const prefix = `${tier}:`;
  if (titleTr.startsWith(prefix)) {
    return titleTr.slice(prefix.length).trim();
  }
  return titleTr;
}

interface TrailSegment {
  id: string;
  d: string;
  state: 'done' | 'active' | 'upcoming';
}

interface UnitMapSectionProps {
  unit: LessonUnit;
  unitNumber: number;
  completedSet: Set<string>;
  prioritySkills: SkillKey[];
  activeLessonId: string | null;
  selectedLessonId: string | null;
  soundEnabled: boolean;
  showBridgeToNext: boolean;
  nextUnitInCurriculum: LessonUnit | null;
  isSingleUnitFiltered: boolean;
  onToggleSelectLesson: (lessonId: string) => void;
  onStartLesson: (lesson: PersonalizedLesson, unit: LessonUnit) => void;
  onJumpToUnit: (unit: LessonUnit) => void;
}

const UnitMapSection: React.FC<UnitMapSectionProps> = ({
  unit,
  unitNumber,
  completedSet,
  prioritySkills,
  activeLessonId,
  selectedLessonId,
  showBridgeToNext,
  nextUnitInCurriculum,
  isSingleUnitFiltered,
  onToggleSelectLesson,
  onStartLesson,
  onJumpToUnit,
}) => {
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const discRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const checkpointRef = useRef<HTMLDivElement | null>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [canvasSize, setCanvasSize] = useState<{ width: number; height: number }>({
    width: 264,
    height: 480,
  });
  const [segments, setSegments] = useState<TrailSegment[]>([]);

  const polarity = unitNumber % 2 === 1 ? 1 : -1;
  const totalLessons = unit.lessons.length;
  const completedCount = unit.lessons.filter((l) => completedSet.has(l.id)).length;
  const isUnitComplete = completedCount === totalLessons && totalLessons > 0;
  const unitPct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;
  const unitSpeechRate = getTierSpeechRate(unit.tier);

  const triggerWidth = canvasSize.width < 360 ? 152 : 176;
  const maxAmplitude = Math.max(
    0,
    Math.min(90, Math.floor((canvasSize.width - triggerWidth) / 2) - 6)
  );

  const recomputeTrail = useCallback(() => {
    const canvasEl = canvasRef.current;
    if (!canvasEl) return;

    const w = canvasEl.clientWidth;
    const h = canvasEl.clientHeight;
    if (w <= 0 || h <= 0) return;

    const localTriggerWidth = w < 360 ? 152 : 176;
    const localAmp = Math.max(
      0,
      Math.min(90, Math.floor((w - localTriggerWidth) / 2) - 6)
    );
    const centerX = w / 2;

    const lessonCenters = unit.lessons.map((_, idx) => {
      const wave = getLessonWaveFactor(idx, totalLessons, polarity);
      const cx = centerX + Math.round(wave * localAmp);
      const cy = getOffsetTopWithin(discRefs.current[idx] ?? null, canvasEl);
      return { x: cx, y: cy };
    });

    const trophyY = getOffsetTopWithin(checkpointRef.current, canvasEl);
    const trophyPoint = { x: centerX, y: trophyY };

    const nextSegments: TrailSegment[] = [];

    if (lessonCenters.length > 0 && lessonCenters[0].y > 0) {
      const p0 = lessonCenters[0];
      const firstDone = completedSet.has(unit.lessons[0].id);
      const firstActive = unit.lessons[0].id === activeLessonId;
      const midY = p0.y * 0.5;
      nextSegments.push({
        id: `${unit.id}-entry`,
        d: `M ${centerX} 0 C ${centerX} ${midY}, ${p0.x} ${midY}, ${p0.x} ${p0.y}`,
        state: firstDone ? 'done' : firstActive ? 'active' : 'upcoming',
      });
    }

    for (let i = 0; i < lessonCenters.length - 1; i++) {
      const p1 = lessonCenters[i];
      const p2 = lessonCenters[i + 1];
      if (p1.y <= 0 || p2.y <= 0) continue;
      const midY = (p1.y + p2.y) / 2;
      const srcLesson = unit.lessons[i];
      const srcDone = completedSet.has(srcLesson.id);
      const srcActive = srcLesson.id === activeLessonId;
      nextSegments.push({
        id: `${unit.id}-seg-${i}`,
        d: `M ${p1.x} ${p1.y} C ${p1.x} ${midY}, ${p2.x} ${midY}, ${p2.x} ${p2.y}`,
        state: srcDone ? 'done' : srcActive ? 'active' : 'upcoming',
      });
    }

    if (lessonCenters.length > 0 && trophyPoint.y > 0) {
      const lastIdx = lessonCenters.length - 1;
      const pLast = lessonCenters[lastIdx];
      const lastLesson = unit.lessons[lastIdx];
      const lastDone = completedSet.has(lastLesson.id);
      const lastActive = lastLesson.id === activeLessonId;
      const midY = (pLast.y + trophyPoint.y) / 2;
      nextSegments.push({
        id: `${unit.id}-to-trophy`,
        d: `M ${pLast.x} ${pLast.y} C ${pLast.x} ${midY}, ${trophyPoint.x} ${midY}, ${trophyPoint.x} ${trophyPoint.y}`,
        state: isUnitComplete || lastDone ? 'done' : lastActive ? 'active' : 'upcoming',
      });
    }

    setCanvasSize((prev) =>
      prev.width === w && prev.height === h ? prev : { width: w, height: h }
    );
    setSegments(nextSegments);
  }, [activeLessonId, completedSet, isUnitComplete, polarity, totalLessons, unit.id, unit.lessons]);

  useLayoutEffect(() => {
    recomputeTrail();
  }, [recomputeTrail, selectedLessonId]);

  useEffect(() => {
    const canvasEl = canvasRef.current;
    if (!canvasEl || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      recomputeTrail();
    });
    ro.observe(canvasEl);
    return () => ro.disconnect();
  }, [recomputeTrail]);

  return (
    <section
      className="unit-map-block"
      aria-label={`Ünite ${unitNumber}: ${unit.titleTr}`}
    >
      {/* Unit Guide / Milestone Banner */}
      <div className={`unit-milestone-banner ${isUnitComplete ? 'is-complete' : ''}`}>
        <div className="unit-banner-eyebrow">
          <div className="unit-badge-group">
            <span className="unit-index-pill">
              <Compass size={12} />
              Ünite {unitNumber}
            </span>
            <span className="unit-cefr-pill">{unit.tier}</span>
          </div>
          <span className="unit-exam-meta tabular">
            {unit.ieltsBand} · {unit.toeflRange}
          </span>
        </div>

        <div>
          <h2 className="unit-banner-title">
            {cleanUnitHeading(unit.titleTr, unit.tier)}
          </h2>
          <p className="unit-banner-subtitle">{unit.subtitleTr}</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
          <div className="unit-progress-row">
            <span className="unit-progress-label tabular">
              {completedCount} / {totalLessons} ders tamamlandı
            </span>
            <span className="small-text tabular" style={{ fontWeight: 700 }}>
              %{unitPct}
            </span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${unitPct}%` }} />
          </div>
        </div>
      </div>

      {/* Sinusoidal Winding Trail & Stepping-Stone Lesson Medallions */}
      <div className="unit-map-canvas" ref={canvasRef}>
        <svg
          className="unit-trail-svg"
          viewBox={`0 0 ${canvasSize.width} ${canvasSize.height}`}
          aria-hidden="true"
        >
          {segments.map((seg) => (
            <g key={seg.id}>
              <path
                d={seg.d}
                fill="none"
                stroke="var(--map-trail-bed)"
                strokeWidth={14}
                strokeLinecap="round"
              />
              <path
                d={seg.d}
                fill="none"
                stroke={
                  seg.state === 'done'
                    ? 'var(--map-trail-done)'
                    : seg.state === 'active'
                    ? 'var(--map-trail-active)'
                    : 'var(--map-trail-upcoming)'
                }
                strokeWidth={seg.state === 'done' ? 5 : 4}
                strokeDasharray={
                  seg.state === 'done'
                    ? undefined
                    : seg.state === 'active'
                    ? '8 8'
                    : '5 9'
                }
                strokeLinecap="round"
              />
            </g>
          ))}
        </svg>

        {unit.lessons.map((lesson, idx) => {
          const done = completedSet.has(lesson.id);
          const isActive = lesson.id === activeLessonId;
          const isPriority = prioritySkills.includes(lesson.focusSkill);
          const isSelected = lesson.id === selectedLessonId;
          const wave = getLessonWaveFactor(idx, totalLessons, polarity);
          const offsetX = Math.round(wave * maxAmplitude);

          const triggerStateClasses = [
            'map-node-trigger',
            done ? 'is-done' : '',
            isActive ? 'is-active' : '',
            isPriority ? 'is-priority' : '',
            isSelected ? 'is-selected' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <div
              key={lesson.id}
              className="map-station"
              data-lesson-node={lesson.id}
            >
              <div
                className="map-station-anchor"
                style={{ transform: `translateX(${offsetX}px)` }}
              >
                {isActive && (
                  <button
                    type="button"
                    className="map-active-callout"
                    onClick={() => onStartLesson(lesson, unit)}
                    aria-label={`Sıradaki ders: ${lesson.titleTr} — Hemen başla`}
                  >
                    <Play size={13} fill="currentColor" />
                    Sıradaki · Başla
                  </button>
                )}

                <button
                  type="button"
                  ref={(el) => {
                    triggerRefs.current[lesson.id] = el;
                  }}
                  className={triggerStateClasses}
                  aria-expanded={isSelected}
                  aria-label={`${idx + 1}. ${lesson.titleTr} (${SKILL_LABELS[lesson.focusSkill]}${
                    done ? ', Tamamlandı' : isActive ? ', Sıradaki ders' : ''
                  }${isPriority ? ', Öncelikli beceri' : ''})`}
                  onClick={() => onToggleSelectLesson(lesson.id)}
                >
                  <span className="map-medallion-wrap">
                    {isActive && <span className="map-halo-pulse" aria-hidden="true" />}
                    <span className="map-outer-ring" aria-hidden="true" />
                    <span
                      className="map-medallion-disc"
                      ref={(el) => {
                        discRefs.current[idx] = el;
                      }}
                    >
                      {renderSkillIcon(lesson.focusSkill, isActive ? 24 : 21)}

                      <span className="map-step-chip tabular" aria-hidden="true">
                        {idx + 1}
                      </span>

                      {done ? (
                        <span className="map-status-corner done" aria-hidden="true">
                          <Check size={13} strokeWidth={3} />
                        </span>
                      ) : isPriority ? (
                        <span className="map-status-corner priority" aria-hidden="true">
                          <Zap size={12} fill="currentColor" />
                        </span>
                      ) : null}
                    </span>
                  </span>

                  <span className="map-node-caption">
                    <span className="map-caption-title">{lesson.titleTr}</span>
                    <span className="map-caption-meta tabular">
                      <span>{SHORT_SKILL_LABELS[lesson.focusSkill]}</span>
                      <span>·</span>
                      <span>+{lesson.xpReward} XP</span>
                      {done && (
                        <span className="map-micro-tag done">
                          <Star size={10} fill="currentColor" />
                          Tamamlandı
                        </span>
                      )}
                      {!done && isActive && (
                        <span className="map-micro-tag active">Sıradaki</span>
                      )}
                      {isPriority && (
                        <span className="map-micro-tag priority">Öncelikli</span>
                      )}
                    </span>
                  </span>
                </button>
              </div>

              {/* Contextual Non-Clipped Lesson Detail & Start Card */}
              {isSelected && (
                <div
                  className={`map-preview-card ${done ? 'is-done' : ''}`}
                  role="region"
                  aria-label={`${lesson.titleTr} ders özeti`}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      e.stopPropagation();
                      onToggleSelectLesson(lesson.id);
                      triggerRefs.current[lesson.id]?.focus();
                    }
                  }}
                >
                  <div className="map-preview-top">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.28rem', minWidth: 0 }}>
                      <div className="map-preview-badges">
                        <span className="unit-cefr-pill">
                          Adım {idx + 1} · {SKILL_LABELS[lesson.focusSkill]}
                        </span>
                        <span className="unit-cefr-pill tabular">
                          {lesson.exercises.length} Soru · +{lesson.xpReward} XP
                        </span>
                        {done && (
                          <span className="map-micro-tag done">
                            <Award size={12} />
                            Tamamlandı
                          </span>
                        )}
                        {isPriority && (
                          <span className="map-micro-tag priority">
                            <Zap size={11} />
                            Öncelikli Odak
                          </span>
                        )}
                      </div>
                      <h3 className="h2-section" style={{ marginTop: '0.1rem' }}>
                        {lesson.titleTr}
                      </h3>
                    </div>

                    <button
                      type="button"
                      className="map-close-btn"
                      onClick={() => {
                        onToggleSelectLesson(lesson.id);
                        triggerRefs.current[lesson.id]?.focus();
                      }}
                      aria-label="Ders özetini kapat"
                    >
                      <X size={17} />
                    </button>
                  </div>

                  <p className="small-text" style={{ color: 'var(--ink)' }}>
                    {lesson.teach.summaryTr}
                  </p>

                  <div className="map-preview-phrase">
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div
                        style={{
                          fontSize: 'var(--text-sm)',
                          fontWeight: 700,
                          color: 'var(--ink)',
                          overflowWrap: 'break-word',
                        }}
                      >
                        “{lesson.teach.keyExpressionEn}”
                      </div>
                      <div className="small-text" style={{ fontSize: '0.75rem' }}>
                        {lesson.teach.phonetic}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="map-audio-btn"
                      onClick={() =>
                        speakEnglish(lesson.teach.keyExpressionEn, unitSpeechRate)
                      }
                    >
                      <Volume2 size={15} />
                      Dinle
                    </button>
                  </div>

                  <button
                    type="button"
                    className={`btn-primary map-preview-cta`}
                    onClick={() => onStartLesson(lesson, unit)}
                  >
                    {done ? <RotateCcw size={16} /> : <Play size={16} />}
                    {done ? 'Tekrar Et' : 'Derse Başla'}
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {/* Unit Milestone Checkpoint / Trophy Endcap */}
        <div className="unit-checkpoint-station">
          <div
            ref={checkpointRef}
            className={`unit-checkpoint-disc ${isUnitComplete ? 'is-complete' : ''}`}
            aria-hidden="true"
          >
            <Trophy size={23} />
          </div>
          <span
            className={`unit-checkpoint-label tabular ${
              isUnitComplete ? 'is-complete' : ''
            }`}
          >
            {isUnitComplete
              ? `Ünite ${unitNumber} Tamamlandı!`
              : `Ünite ${unitNumber} Hedef Noktası · ${completedCount}/${totalLessons}`}
          </span>

          {isSingleUnitFiltered && nextUnitInCurriculum && (
            <button
              type="button"
              className="journey-pill-btn"
              style={{ marginTop: '0.25rem' }}
              onClick={() => onJumpToUnit(nextUnitInCurriculum)}
            >
              Sonraki Ünite: {nextUnitInCurriculum.tier}
              <ArrowRight size={15} />
            </button>
          )}
        </div>
      </div>

      {showBridgeToNext && (
        <div
          className={`unit-bridge-stem ${isUnitComplete ? 'is-complete' : ''}`}
          aria-hidden="true"
        />
      )}
    </section>
  );
};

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

  const initialSub = useMemo<SubFilter>(() => {
    const t = learner.placement?.tier ?? '';
    if (t.endsWith('High')) return 'High';
    if (t.endsWith('Mid')) return 'Mid';
    if (t.endsWith('Low')) return 'Low';
    return 'ALL';
  }, [learner.placement]);

  const [showAllUnits, setShowAllUnits] = useState<boolean>(
    () => !learner.placement
  );
  const [majorLevel, setMajorLevel] = useState<MajorCefr>(initialMajor);
  const [subFilter, setSubFilter] = useState<SubFilter>(initialSub);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);

  const [activeLessonRun, setActiveLessonRun] = useState<{
    lesson: PersonalizedLesson;
    unit: LessonUnit;
  } | null>(null);
  const [phase, setPhase] = useState<'teach' | 'practice' | 'done'>('teach');
  const [exerciseIdx, setExerciseIdx] = useState(0);
  const [results, setResults] = useState<
    Array<{ item: ExerciseItem; correct: boolean }>
  >([]);
  const [lastEarnedXp, setLastEarnedXp] = useState<number>(0);

  const completedSet = useMemo(
    () => new Set(learner.completedLessonIds),
    [learner.completedLessonIds]
  );

  const prioritySkills = learner.placement?.prioritySkills ?? [];

  const totalCurriculumLessons = useMemo(
    () => CURRICULUM_UNITS.reduce((acc, u) => acc + u.lessons.length, 0),
    []
  );

  const hasSubLevels =
    !showAllUnits &&
    (majorLevel === 'B1' || majorLevel === 'B2' || majorLevel === 'C1');

  const visibleUnits = useMemo<LessonUnit[]>(() => {
    if (showAllUnits) {
      return CURRICULUM_UNITS;
    }
    const majorMatches = CURRICULUM_UNITS.filter(
      (u) => u.majorLevel === majorLevel
    );
    if (!hasSubLevels || subFilter === 'ALL') {
      return majorMatches.length > 0 ? majorMatches : [CURRICULUM_UNITS[0]];
    }
    const exactMatches = majorMatches.filter((u) => u.subLevel === subFilter);
    return exactMatches.length > 0 ? exactMatches : majorMatches;
  }, [hasSubLevels, majorLevel, showAllUnits, subFilter]);

  const globalNextTarget = useMemo<{
    lesson: PersonalizedLesson;
    unit: LessonUnit;
  } | null>(() => {
    const startIdx = learner.placement
      ? Math.max(
          0,
          CURRICULUM_UNITS.findIndex((u) => u.tier === learner.placement?.tier)
        )
      : 0;

    const orderedUnits = [
      ...CURRICULUM_UNITS.slice(startIdx),
      ...CURRICULUM_UNITS.slice(0, startIdx),
    ];

    for (const unit of orderedUnits) {
      for (const lesson of unit.lessons) {
        if (!completedSet.has(lesson.id)) {
          return { lesson, unit };
        }
      }
    }
    return null;
  }, [completedSet, learner.placement]);

  const activeMapLessonId = useMemo<string | null>(() => {
    if (
      globalNextTarget &&
      visibleUnits.some((u) => u.id === globalNextTarget.unit.id)
    ) {
      return globalNextTarget.lesson.id;
    }
    for (const unit of visibleUnits) {
      for (const lesson of unit.lessons) {
        if (!completedSet.has(lesson.id)) {
          return lesson.id;
        }
      }
    }
    return null;
  }, [completedSet, globalNextTarget, visibleUnits]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedLessonId) {
        setSelectedLessonId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedLessonId]);

  const handleSelectMajor = (lvl: MajorCefr) => {
    setShowAllUnits(false);
    setMajorLevel(lvl);
    setSubFilter('ALL');
    setSelectedLessonId(null);
  };

  const handleToggleSelectLesson = useCallback((lessonId: string) => {
    setSelectedLessonId((prev) => (prev === lessonId ? null : lessonId));
  }, []);

  const handleStartLesson = useCallback(
    (lesson: PersonalizedLesson, unit: LessonUnit) => {
      setSelectedLessonId(null);
      setActiveLessonRun({ lesson, unit });
      setPhase('teach');
      setExerciseIdx(0);
      setResults([]);
      setLastEarnedXp(lesson.xpReward);
    },
    []
  );

  const handleJumpToUnit = useCallback((targetUnit: LessonUnit) => {
    setShowAllUnits(false);
    setMajorLevel(targetUnit.majorLevel);
    setSubFilter(targetUnit.subLevel ?? 'ALL');
    setSelectedLessonId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleScrollToActive = () => {
    const target = globalNextTarget;
    if (!target) return;

    const isVisible = visibleUnits.some((u) => u.id === target.unit.id);
    if (!isVisible) {
      setShowAllUnits(true);
    }
    setSelectedLessonId(target.lesson.id);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const el = document.querySelector<HTMLElement>(
          `[data-lesson-node="${target.lesson.id}"]`
        );
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  };

  const handleExerciseComplete = (res: {
    correct: boolean;
    skipped?: boolean;
  }) => {
    if (!activeLessonRun) return;
    const { lesson: activeLesson } = activeLessonRun;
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
      setLastEarnedXp(xpEarned);
      playFeedbackSound('complete', learner.soundEnabled);
      onCompleteLesson({
        lesson: activeLesson,
        xpEarned,
        learnedTerms: nextResults.filter((r) => Boolean(r.item.memoryTerm)),
      });
      setPhase('done');
    }
  };

  if (activeLessonRun) {
    const { lesson: activeLesson, unit: currentUnit } = activeLessonRun;
    const unitRate = getTierSpeechRate(currentUnit.tier);
    const totalSteps = activeLesson.exercises.length + 1;
    const currentStep = phase === 'teach' ? 1 : exerciseIdx + 2;
    const studioProgress =
      phase === 'done' ? 100 : Math.round((currentStep / totalSteps) * 100);

    if (phase === 'teach') {
      return (
        <div className="view-fit">
          <div className="stage-panel fill-pane">
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.45rem',
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.5rem',
                  flexWrap: 'wrap',
                }}
              >
                <button
                  type="button"
                  className="btn-ghost"
                  style={{ minHeight: '44px' }}
                  onClick={() => setActiveLessonRun(null)}
                >
                  <ArrowLeft size={16} />
                  Haritaya Dön
                </button>
                <span
                  className="small-text tabular"
                  style={{ fontWeight: 700, color: 'var(--ink)' }}
                >
                  Adım 1 / {totalSteps} · {SKILL_LABELS[activeLesson.focusSkill]}
                </span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${studioProgress}%` }}
                />
              </div>
            </div>

            <div
              className="scroll-pane"
              style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}
            >
              <div>
                <h1 className="h1-hero">{activeLesson.teach.titleTr}</h1>
                <p
                  className="body-text"
                  style={{ marginTop: '0.25rem', color: 'var(--ink)' }}
                >
                  {activeLesson.teach.summaryTr}
                </p>
              </div>

              <div className="teach-spotlight">
                <div style={{ minWidth: 0, flex: '1 1 160px' }}>
                  <strong
                    style={{
                      fontSize: '1.05rem',
                      display: 'block',
                      overflowWrap: 'break-word',
                    }}
                  >
                    {activeLesson.teach.keyExpressionEn}
                  </strong>
                  <span className="small-text">
                    {activeLesson.teach.phonetic}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ minHeight: '44px' }}
                  onClick={() =>
                    speakEnglish(activeLesson.teach.keyExpressionEn, unitRate)
                  }
                >
                  <Volume2 size={16} />
                  Dinle ({unitRate}x)
                </button>
              </div>

              <div className="teach-two-col">
                <div
                  className="inset-band"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.2rem',
                  }}
                >
                  <strong className="small-text" style={{ color: 'var(--ink)' }}>
                    Türkçe Mantık İpucu
                  </strong>
                  <p className="small-text">{activeLesson.teach.turkishTipTr}</p>
                </div>

                <div
                  className="inset-band"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.2rem',
                  }}
                >
                  <strong className="small-text" style={{ color: 'var(--ink)' }}>
                    Dikkat Edilecek Hata
                  </strong>
                  <p className="small-text">
                    {activeLesson.teach.commonMistakeTr}
                  </p>
                </div>
              </div>

              <div
                style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}
              >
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
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontWeight: 700,
                          fontSize: 'var(--text-sm)',
                          overflowWrap: 'break-word',
                        }}
                      >
                        {ex.en}
                      </div>
                      <div className="small-text">{ex.tr}</div>
                    </div>
                    <button
                      type="button"
                      className="icon-btn"
                      style={{
                        minWidth: '44px',
                        minHeight: '44px',
                        flexShrink: 0,
                      }}
                      onClick={() => speakEnglish(ex.en, unitRate)}
                      aria-label="Örneği dinle"
                    >
                      <Volume2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                flexShrink: 0,
              }}
            >
              <button
                type="button"
                className="btn-primary"
                style={{
                  minHeight: '46px',
                  maxWidth: '100%',
                  textAlign: 'center',
                }}
                onClick={() => setPhase('practice')}
              >
                <Play size={16} style={{ flexShrink: 0 }} />
                <span>
                  Anladım, Alıştırmaya Geç ({activeLesson.exercises.length} Soru)
                </span>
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
            <div
              style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  color: 'var(--correct-ink)',
                }}
              >
                <Award size={26} />
                <span style={{ fontWeight: 800, fontSize: 'var(--text-body)' }}>
                  +{lastEarnedXp || activeLesson.xpReward} XP Kazanıldı
                </span>
              </div>
              <h1 className="h1-hero">{activeLesson.titleTr} Tamamlandı</h1>
              <p className="body-text">
                Doğruluk oranın: <strong>%{accuracy}</strong> ({correctTotal}/
                {results.length}). Öğrendiğin yapılar FSRS-6 tekrar destene
                kaydedildi.
              </p>
            </div>
            <div>
              <button
                type="button"
                className="btn-primary"
                style={{ minHeight: '46px' }}
                onClick={() => setActiveLessonRun(null)}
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
        <div className="stage-panel fill-pane">
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.45rem',
              flexShrink: 0,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
                flexWrap: 'wrap',
              }}
            >
              <button
                type="button"
                className="btn-ghost"
                style={{ minHeight: '44px' }}
                onClick={() => setActiveLessonRun(null)}
              >
                <ArrowLeft size={16} />
                Çık
              </button>
              <span
                className="small-text tabular"
                style={{ fontWeight: 700, color: 'var(--ink)' }}
              >
                {currentUnit.tier} · Alıştırma {exerciseIdx + 1} /{' '}
                {activeLesson.exercises.length}
              </span>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${studioProgress}%` }}
              />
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
  const completedTotal = learner.completedLessonIds.length;
  const journeyPct = Math.min(
    100,
    Math.round((completedTotal / totalCurriculumLessons) * 100)
  );

  return (
    <div className="view-fit">
      <div className="stage-panel fill-pane">
        {/* Journey Header, Progress & CEFR Controls */}
        <div className="journey-header-card">
          <div className="journey-top-row">
            <div>
              <h1 className="h1-hero">Öğrenme Haritası</h1>
              <p className="small-text">
                {learner.placement
                  ? `Seviyen: ${learner.placement.tier} · Adım adım ders haritası`
                  : 'A1’den C1’e uzanan adım adım etkileşimli ders yolculuğu'}
              </p>
            </div>
            {!learner.placement && (
              <button
                type="button"
                className="btn-primary"
                style={{ minHeight: '44px' }}
                onClick={onStartPlacement}
              >
                <Sparkles size={15} />
                Seviye Testi
              </button>
            )}
          </div>

          <div className="journey-stats-bar">
            <div className="journey-stat-box">
              <div className="journey-stat-head">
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

            <div className="journey-stat-box">
              <div className="journey-stat-head">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Award size={14} />
                  Harita İlerlemesi
                </span>
                <span className="tabular">
                  {completedTotal} / {totalCurriculumLessons} ders
                </span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${journeyPct}%` }} />
              </div>
            </div>
          </div>

          <div className="journey-toolbar">
            <button
              type="button"
              className={`journey-pill-btn ${showAllUnits ? 'active' : ''}`}
              aria-pressed={showAllUnits}
              onClick={() => {
                setShowAllUnits(true);
                setSelectedLessonId(null);
              }}
            >
              <MapIcon size={15} />
              Tüm Harita ({CURRICULUM_UNITS.length} Ünite)
            </button>

            {globalNextTarget && (
              <button
                type="button"
                className="journey-pill-btn jump-next"
                onClick={handleScrollToActive}
              >
                <Play size={14} fill="currentColor" />
                Sıradaki Ders
              </button>
            )}
          </div>

          {/* Major CEFR Level Selector (A1..C1) */}
          <div
            className="nav-segmented nav-segmented-block"
            role="group"
            aria-label="CEFR seviye seçici"
          >
            {MAJOR_LEVELS.map((lvl) => {
              const isSelectedMajor = !showAllUnits && majorLevel === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  className={`nav-tab ${isSelectedMajor ? 'active' : ''}`}
                  aria-pressed={isSelectedMajor}
                  onClick={() => handleSelectMajor(lvl)}
                >
                  {lvl}
                </button>
              );
            })}
          </div>

          {/* Sub-level Selector (Tümü / Low / Mid / High) for B1, B2, C1 */}
          {hasSubLevels && (
            <div
              className="nav-segmented nav-segmented-block"
              role="group"
              aria-label={`${majorLevel} alt seviye seçici`}
            >
              {SUB_FILTERS.map((sub) => (
                <button
                  key={sub.key}
                  type="button"
                  className={`nav-tab ${subFilter === sub.key ? 'active' : ''}`}
                  aria-pressed={subFilter === sub.key}
                  onClick={() => {
                    setSubFilter(sub.key);
                    setSelectedLessonId(null);
                  }}
                >
                  {sub.key === 'ALL' ? 'Tümü' : `${majorLevel} ${sub.label}`}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Sequential Vertical Winding Multi-Unit Lesson Map */}
        <div className="journey-map-stream">
          {visibleUnits.map((unit, idx) => {
            const globalIdx = CURRICULUM_UNITS.findIndex((u) => u.id === unit.id);
            const unitNumber = globalIdx >= 0 ? globalIdx + 1 : idx + 1;
            const nextCurriculumUnit =
              globalIdx >= 0 && globalIdx + 1 < CURRICULUM_UNITS.length
                ? CURRICULUM_UNITS[globalIdx + 1]
                : null;

            return (
              <UnitMapSection
                key={unit.id}
                unit={unit}
                unitNumber={unitNumber}
                completedSet={completedSet}
                prioritySkills={prioritySkills}
                activeLessonId={activeMapLessonId}
                selectedLessonId={selectedLessonId}
                soundEnabled={learner.soundEnabled}
                showBridgeToNext={idx < visibleUnits.length - 1}
                nextUnitInCurriculum={nextCurriculumUnit}
                isSingleUnitFiltered={visibleUnits.length === 1}
                onToggleSelectLesson={handleToggleSelectLesson}
                onStartLesson={handleStartLesson}
                onJumpToUnit={handleJumpToUnit}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};
