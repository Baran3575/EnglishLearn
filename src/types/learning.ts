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

export interface LessonUnit {
  id: string;
  titleTr: string;
  subtitleTr: string;
  tier: CefrTier;
  focusSkill: SkillKey;
  xpReward: number;
  exercises: ExerciseItem[];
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
  halfLifeHours: number;
  reps: number;
  lapses: number;
  lastReviewedAt: number;
  nextReviewAt: number;
  lastGrade: 1 | 2 | 3 | 4;
}

export interface PlacementResult {
  tier: CefrTier;
  overallScore: number;
  skillScores: Record<SkillKey, number>;
  skippedListening: boolean;
  skippedSpeaking: boolean;
  answeredCount: number;
  correctCount: number;
  profileTitle: string;
  profileSummary: string;
  prioritySkills: SkillKey[];
  completedAt: number;
}

export interface LearnerState {
  theme: 'light' | 'dark';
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
