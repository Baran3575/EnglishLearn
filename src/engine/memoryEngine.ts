import {
  CEFR_EXAM_MAP,
  CEFR_TIERS,
  CefrTier,
  MemoryCard,
  PlacementResult,
  SKILL_LABELS,
  SkillKey,
} from '../types/learning';

const DAY_MS = 24 * 60 * 60 * 1000;

// Official FSRS-6 default 21-parameter vector (open-spaced-repetition/srs-benchmark)
const W = [
  0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722,
  0.1666, 0.796, 1.4835, 0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425,
  0.0912, 0.0658, 0.1542,
];

function clampDifficulty(d: number): number {
  return Math.max(1, Math.min(10, Number(d.toFixed(2))));
}

/**
 * FSRS-6 Power-Law Forgetting Curve:
 * R(t, S) = (1 + factor * t / S)^(-w20)
 */
export function computeRetrievability(card: MemoryCard, now = Date.now()): number {
  const elapsedDays = Math.max(0, (now - card.lastReviewedAt) / DAY_MS);
  if (card.stabilityDays <= 0) return 0;
  const decay = card.decay || W[20];
  const factor = Math.pow(0.9, -1 / decay) - 1;
  const r = Math.pow(1 + (factor * elapsedDays) / card.stabilityDays, -decay);
  return Math.max(0, Math.min(1, r));
}

function initialStability(grade: 1 | 2 | 3 | 4): number {
  return Math.max(0.1, W[grade - 1]);
}

function initialDifficulty(grade: 1 | 2 | 3 | 4): number {
  return clampDifficulty(W[4] - Math.exp(W[5] * (grade - 1)) + 1);
}

export function createMemoryCard(params: {
  id: string;
  en: string;
  tr: string;
  phonetic: string;
  exampleEn: string;
  exampleTr: string;
  tier: CefrTier;
  skill: SkillKey;
  initialCorrect: boolean;
  isWeakSkill?: boolean;
}): MemoryCard {
  const now = Date.now();
  const grade: 1 | 2 | 3 | 4 = params.initialCorrect ? 3 : 1;
  const baseS = initialStability(grade) * (params.isWeakSkill ? 0.85 : 1.0);
  const baseD = initialDifficulty(grade) + (params.isWeakSkill ? 0.5 : 0);

  return {
    id: params.id,
    en: params.en,
    tr: params.tr,
    phonetic: params.phonetic,
    exampleEn: params.exampleEn,
    exampleTr: params.exampleTr,
    tier: params.tier,
    skill: params.skill,
    stabilityDays: Number(baseS.toFixed(2)),
    difficulty: clampDifficulty(baseD),
    decay: W[20],
    reps: 1,
    lapses: params.initialCorrect ? 0 : 1,
    lastReviewedAt: now,
    nextReviewAt: now + baseS * DAY_MS,
    lastGrade: grade,
  };
}

/**
 * FSRS-6 Memory State Update (open-spaced-repetition/srs-benchmark):
 * Handles same-day short-term stability, mean-reversion difficulty,
 * and personalized weak-skill priority weighting.
 */
export function reviewMemoryCard(
  card: MemoryCard,
  grade: 1 | 2 | 3 | 4,
  prioritySkills: SkillKey[] = [],
  now = Date.now()
): MemoryCard {
  const elapsedDays = Math.max(0, (now - card.lastReviewedAt) / DAY_MS);
  const r = computeRetrievability(card, now);
  const isPrioritySkill = prioritySkills.includes(card.skill);
  const skillFactor = isPrioritySkill ? 0.88 : 1.0;

  // FSRS-6 linear damping + mean reversion for Difficulty D
  const deltaD = -W[6] * (grade - 3);
  const dPrime = card.difficulty + deltaD * ((10 - card.difficulty) / 9);
  const d0Easy = initialDifficulty(4);
  const nextD = clampDifficulty(W[7] * d0Easy + (1 - W[7]) * dPrime);

  let nextS = card.stabilityDays;
  let lapses = card.lapses;

  if (elapsedDays < 1) {
    // FSRS-6 Same-day review stability formula
    let sInc = Math.exp(W[17] * (grade - 3 + W[18])) * Math.pow(card.stabilityDays, -W[19]);
    if (grade >= 3) {
      sInc = Math.max(1, sInc);
    }
    nextS = card.stabilityDays * sInc * skillFactor;
    if (grade === 1) lapses += 1;
  } else if (grade === 1) {
    // FSRS-6 Post-lapse stability
    lapses += 1;
    nextS =
      W[11] *
      Math.pow(nextD, -W[12]) *
      (Math.pow(card.stabilityDays + 1, W[13]) - 1) *
      Math.exp(W[14] * (1 - r)) *
      skillFactor;
  } else {
    // FSRS-6 Recall stability
    const hardPenalty = grade === 2 ? W[15] : 1;
    const easyBonus = grade === 4 ? W[16] : 1;
    nextS =
      card.stabilityDays *
      (1 +
        Math.exp(W[8]) *
          (11 - nextD) *
          Math.pow(card.stabilityDays, -W[9]) *
          (Math.exp(W[10] * (1 - r)) - 1) *
          hardPenalty *
          easyBonus) *
      skillFactor;
  }

  nextS = Math.max(0.15, Math.min(365, Number(nextS.toFixed(2))));

  return {
    ...card,
    stabilityDays: nextS,
    difficulty: nextD,
    decay: card.decay || W[20],
    reps: card.reps + 1,
    lapses,
    lastReviewedAt: now,
    nextReviewAt: now + nextS * DAY_MS,
    lastGrade: grade,
  };
}

export function getDueCards(
  deck: Record<string, MemoryCard>,
  prioritySkills: SkillKey[] = [],
  now = Date.now()
): MemoryCard[] {
  const cards = Object.values(deck);
  return cards.sort((a, b) => {
    const aDue = a.nextReviewAt <= now ? 1 : 0;
    const bDue = b.nextReviewAt <= now ? 1 : 0;
    if (aDue !== bDue) return bDue - aDue;

    const aPriority = prioritySkills.includes(a.skill) ? 0.1 : 0;
    const bPriority = prioritySkills.includes(b.skill) ? 0.1 : 0;
    return computeRetrievability(a, now) - aPriority - (computeRetrievability(b, now) - bPriority);
  });
}

export function scoreToCefrTier(score: number): CefrTier {
  if (score < 16) return 'A1';
  if (score < 30) return 'A2';
  if (score < 40) return 'B1 Low';
  if (score < 50) return 'B1 Mid';
  if (score < 60) return 'B1 High';
  if (score < 68) return 'B2 Low';
  if (score < 76) return 'B2 Mid';
  if (score < 84) return 'B2 High';
  if (score < 90) return 'C1 Low';
  if (score < 95) return 'C1 Mid';
  return 'C1 High';
}

export function tierIndex(tier: CefrTier): number {
  return CEFR_TIERS.indexOf(tier);
}

const BOUNDARIES = [16, 30, 40, 50, 60, 68, 76, 84, 90, 95];

/**
 * Determines whether an extra +15 clarification round is needed
 * based on borderline score proximity, skill variance, or unknown/skipped items.
 */
export function shouldTriggerExtraRound(params: {
  skillCorrect: Record<SkillKey, number>;
  skillTotal: Record<SkillKey, number>;
  tierPoints: number;
  maxTierPoints: number;
  unknownCount: number;
}): boolean {
  const skills: SkillKey[] = ['vocabulary', 'grammar', 'listening', 'speaking', 'reading'];
  const evaluatedPcts: number[] = [];
  for (const s of skills) {
    if (params.skillTotal[s] > 0) {
      evaluatedPcts.push((params.skillCorrect[s] / params.skillTotal[s]) * 100);
    }
  }
  if (evaluatedPcts.length === 0) return true;

  const avgAcc = evaluatedPcts.reduce((a, b) => a + b, 0) / evaluatedPcts.length;
  const diffRatio = params.maxTierPoints > 0 ? (params.tierPoints / params.maxTierPoints) * 100 : 0;
  const score = Math.round(avgAcc * 0.55 + diffRatio * 0.45);

  const nearBoundary = BOUNDARIES.some((b) => Math.abs(score - b) <= 4);
  const spread = Math.max(...evaluatedPcts) - Math.min(...evaluatedPcts);

  return nearBoundary || spread >= 35 || params.unknownCount >= 3;
}

export function buildPlacementProfile(params: {
  skillCorrect: Record<SkillKey, number>;
  skillTotal: Record<SkillKey, number>;
  tierPoints: number;
  maxTierPoints: number;
  skippedListening: boolean;
  skippedSpeaking: boolean;
  answeredCount: number;
  correctCount: number;
  unknownCount: number;
  usedExtraRound: boolean;
}): PlacementResult {
  const skills: SkillKey[] = ['vocabulary', 'grammar', 'listening', 'speaking', 'reading'];
  const skillScores: Record<SkillKey, number> = {
    vocabulary: 0,
    grammar: 0,
    listening: 0,
    speaking: 0,
    reading: 0,
  };

  let activeWeightSum = 0;
  let weightedScoreSum = 0;

  for (const s of skills) {
    const total = params.skillTotal[s];
    const correct = params.skillCorrect[s];
    if (total === 0) {
      skillScores[s] = -1;
      continue;
    }
    const pct = Math.round((correct / total) * 100);
    skillScores[s] = pct;
    const weight = s === 'grammar' || s === 'vocabulary' ? 1.2 : 1.0;
    activeWeightSum += weight;
    weightedScoreSum += pct * weight;
  }

  const accuracyRatio = activeWeightSum > 0 ? weightedScoreSum / activeWeightSum : 0;
  const difficultyRatio =
    params.maxTierPoints > 0 ? (params.tierPoints / params.maxTierPoints) * 100 : 0;

  const overallScore = Math.round(accuracyRatio * 0.55 + difficultyRatio * 0.45);
  const tier = scoreToCefrTier(overallScore);
  const exam = CEFR_EXAM_MAP[tier];

  const evaluatedSkills = skills
    .filter((s) => skillScores[s] >= 0)
    .sort((a, b) => skillScores[a] - skillScores[b]);

  const prioritySkills = evaluatedSkills.slice(0, 2);
  if (params.skippedSpeaking && !prioritySkills.includes('speaking')) {
    prioritySkills.push('speaking');
  }

  const weakest = prioritySkills[0];
  let profileTitle = `${tier} Dengeli Gelişim Profili`;
  if (weakest === 'speaking' || weakest === 'vocabulary') {
    profileTitle = `${tier} Konuşma ve Kelime Odaklı Profil`;
  } else if (weakest === 'grammar') {
    profileTitle = `${tier} Dilbilgisi Yapılandırma Profili`;
  } else if (weakest === 'listening') {
    profileTitle = `${tier} İşitsel Anlama Profili`;
  }

  const weakNames = prioritySkills.map((s) => SKILL_LABELS[s]).join(' ve ');
  const extraNote = params.usedExtraRound
    ? ' Sınırda kalan becerileri netleştirmek için +15 ek soru uygulandı.'
    : '';
  const skippedNote =
    params.skippedListening || params.skippedSpeaking
      ? ' Atladığın sesli/konuşma bölümleri puanını düşürmedi.'
      : '';

  const profileSummary = `${tier} (IELTS ${exam.ielts}, TOEFL ${exam.toefl}) seviyesine yerleştin. FSRS-6 algoritması ${weakNames} alanlarını önceliklendirerek kalıcılığı optimize edecek.${extraNote}${skippedNote}`;

  return {
    tier,
    ieltsEstimate: exam.ielts,
    toeflEstimate: exam.toefl,
    overallScore,
    skillScores,
    skippedListening: params.skippedListening,
    skippedSpeaking: params.skippedSpeaking,
    answeredCount: params.answeredCount,
    correctCount: params.correctCount,
    unknownCount: params.unknownCount,
    usedExtraRound: params.usedExtraRound,
    profileTitle,
    profileSummary,
    prioritySkills,
    completedAt: Date.now(),
  };
}
