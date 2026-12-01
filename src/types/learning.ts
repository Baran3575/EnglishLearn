export type CefrTier =
  | 'A1'
  | 'A2'
  | 'B1 Low'
  | 'B1 Mid'
  | 'B1 High'
  | 'B2 Low'
  | 'B2 Mid'
  | 'B2 High'
  | 'C1 Low'
  | 'C1 Mid'
  | 'C1 High';

export const CEFR_TIERS: CefrTier[] = [
  'A1',
  'A2',
  'B1 Low',
  'B1 Mid',
  'B1 High',
  'B2 Low',
  'B2 Mid',
  'B2 High',
  'C1 Low',
  'C1 Mid',
  'C1 High',
];

export const CEFR_EXAM_MAP: Record<CefrTier, { ielts: string; toefl: string }> = {
  A1: { ielts: '2.0 - 2.5', toefl: '10 - 20' },
  A2: { ielts: '3.0 - 3.5', toefl: '21 - 31' },
  'B1 Low': { ielts: '4.0', toefl: '32 - 41' },
  'B1 Mid': { ielts: '4.5', toefl: '42 - 51' },
  'B1 High': { ielts: '5.0', toefl: '52 - 61' },
  'B2 Low': { ielts: '5.5', toefl: '62 - 71' },
  'B2 Mid': { ielts: '6.0', toefl: '72 - 83' },
  'B2 High': { ielts: '6.5', toefl: '84 - 94' },
  'C1 Low': { ielts: '7.0', toefl: '95 - 101' },
  'C1 Mid': { ielts: '7.5', toefl: '102 - 109' },
  'C1 High': { ielts: '8.0 - 8.5', toefl: '110 - 117' },
};

export type SkillKey =
  | 'vocabulary'
  | 'grammar'
  | 'listening'
  | 'speaking'
  | 'reading';

export const SKILL_LABELS: Record<SkillKey, string> = {
  vocabulary: 'Kelime Bilgisi',
  grammar: 'Dilbilgisi',
  listening: 'Dinleme',
  speaking: 'Konuşma ve Telaffuz',
  reading: 'Okuma Anlama',
};

export type ExerciseKind =
  | 'multiple_choice'
  | 'word_bank'
  | 'listening'
  | 'speaking'
  | 'reading'
  | 'cloze'
  | 'matching';

export interface MatchingPair {
  id: string;
  tr: string;
  en: string;
}

export interface ExerciseItem {
  id: string;
  kind: ExerciseKind;
  skill: SkillKey;
  tier: CefrTier;
  promptTr: string;
  promptEn?: string;
  passageEn?: string;
  audioText?: string;
  options?: string[];
  correctAnswer: string;
  wordBank?: string[];
  pairs?: MatchingPair[];
  explanationTr: string;
  memoryTerm?: {
    en: string;
    tr: string;
    phonetic: string;
    exampleEn: string;
    exampleTr: string;
  };
}

export interface TeachCard {
  titleTr: string;
  summaryTr: string;
  turkishTipTr: string;
  commonMistakeTr: string;
  keyExpressionEn: string;
  phonetic: string;
  examples: Array<{ en: string; tr: string }>;
}

export interface PersonalizedLesson {
  id: string;
  titleTr: string;
  focusSkill: SkillKey;
  xpReward: number;
  teach: TeachCard;
  exercises: ExerciseItem[];
}

export type MajorCefr = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';

export interface LessonUnit {
  id: string;
  majorLevel: MajorCefr;
  subLevel?: 'Low' | 'Mid' | 'High';
  titleTr: string;
  subtitleTr: string;
  tier: CefrTier;
  ieltsBand: string;
  toeflRange: string;
  lessons: PersonalizedLesson[];
}

export interface MemoryCard {
  id: string;
  en: string;
  tr: string;
  phonetic: string;
  exampleEn: string;
  exampleTr: string;
  tier: CefrTier;
  skill: SkillKey;
  stabilityDays: number;
  difficulty: number;
  decay: number;
  reps: number;
  lapses: number;
  lastReviewedAt: number;
  nextReviewAt: number;
  lastGrade: 1 | 2 | 3 | 4;
}

export interface PlacementResult {
  tier: CefrTier;
  ieltsEstimate: string;
  toeflEstimate: string;
  overallScore: number;
  skillScores: Record<SkillKey, number>;
  skippedListening: boolean;
  skippedSpeaking: boolean;
  answeredCount: number;
  correctCount: number;
  unknownCount: number;
  usedExtraRound: boolean;
  profileTitle: string;
  profileSummary: string;
  prioritySkills: SkillKey[];
  completedAt: number;
}

export interface LearnerState {
  theme: 'dark' | 'light';
  soundEnabled: boolean;
  xp: number;
  streakDays: number;
  dailyGoalXp: number;
  todayXp: number;
  lastActiveDate: string;
  completedLessonIds: string[];
  seenPlacementIds: string[];
  placement: PlacementResult | null;
  placementHistory: PlacementResult[];
  memoryDeck: Record<string, MemoryCard>;
}
