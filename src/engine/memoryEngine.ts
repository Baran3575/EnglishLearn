import {
  CEFR_TIERS,
  CefrTier,
  MemoryCard,
  PlacementResult,
  SKILL_LABELS,
  SkillKey,
} from '../types/learning';

const LN_09 = Math.log(0.9);
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Computes current recall probability R in [0, 1] using FSRS power/exponential decay
 * coupled with HLR half-life tracking.
 */
export function computeRetrievability(card: MemoryCard, now = Date.now()): number {
  const elapsedDays = Math.max(0, (now - card.lastReviewedAt) / DAY_MS);
  if (card.stabilityDays <= 0) return 0;
  const r = Math.exp((LN_09 * elapsedDays) / card.stabilityDays);
  return Math.max(0, Math.min(1, r));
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
  const baseStability = params.initialCorrect
    ? params.isWeakSkill
      ? 0.75
      : 1.5
    : 0.25;
  const difficulty = params.initialCorrect
    ? params.isWeakSkill
      ? 6.0
      : 4.5
    : 7.2;
  const halfLifeHours = baseStability * 24 * 6.5788;

  return {
    id: params.id,
    en: params.en,
    tr: params.tr,
    phonetic: params.phonetic,
    exampleEn: params.exampleEn,
    exampleTr: params.exampleTr,
    tier: params.tier,
    skill: params.skill,
    stabilityDays: baseStability,
    difficulty,
    halfLifeHours,
    reps: 1,
    lapses: params.initialCorrect ? 0 : 1,
    lastReviewedAt: now,
    nextReviewAt: now + baseStability * DAY_MS,
    lastGrade: params.initialCorrect ? 3 : 1,
  };
}

/**
 * AURA-SRS update:
 * Combines FSRS stability growth with HLR half-life sensitivity and
 * user-profile weak-skill weighting.
 */
export function reviewMemoryCard(
  card: MemoryCard,
  grade: 1 | 2 | 3 | 4,
  prioritySkills: SkillKey[] = [],
  now = Date.now()
): MemoryCard {
  const r = computeRetrievability(card, now);
  const isPrioritySkill = prioritySkills.includes(card.skill);
  const skillFactor = isPrioritySkill ? 0.85 : 1.0;

  let nextDifficulty = card.difficulty + (3 - grade) * 0.65;
  nextDifficulty = Math.max(1, Math.min(10, nextDifficulty));

  let nextStability = card.stabilityDays;
  let lapses = card.lapses;

  if (grade === 1) {
    lapses += 1;
    nextStability = Math.max(0.2, card.stabilityDays * 0.35 * skillFactor);
  } else {
    const gradeMultiplier = grade === 2 ? 1.35 : grade === 3 ? 2.15 : 2.9;
    const difficultyDamping = 1 + (10 - nextDifficulty) * 0.08;
    const spacingBonus = 1 + (1 - r) * 0.85;
    nextStability = Math.min(
      180,
      Math.max(
        0.5,
        card.stabilityDays * gradeMultiplier * difficultyDamping * spacingBonus * skillFactor
      )
    );
  }

  const halfLifeHours = nextStability * 24 * 6.5788;

  return {
    ...card,
    stabilityDays: Number(nextStability.toFixed(2)),
    difficulty: Number(nextDifficulty.toFixed(2)),
    halfLifeHours: Number(halfLifeHours.toFixed(1)),
    reps: card.reps + 1,
    lapses,
    lastReviewedAt: now,
    nextReviewAt: now + nextStability * DAY_MS,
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

    const aPriority = prioritySkills.includes(a.skill) ? 0.12 : 0;
    const bPriority = prioritySkills.includes(b.skill) ? 0.12 : 0;
    const aScore = computeRetrievability(a, now) - aPriority;
    const bScore = computeRetrievability(b, now) - bPriority;
    return aScore - bScore;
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

export function buildPlacementProfile(params: {
  skillCorrect: Record<SkillKey, number>;
  skillTotal: Record<SkillKey, number>;
  tierPoints: number;
  maxTierPoints: number;
  skippedListening: boolean;
  skippedSpeaking: boolean;
  answeredCount: number;
  correctCount: number;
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
      skillScores[s] = -1; // skipped / not evaluated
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
    profileTitle = `${tier} Yapısal Dilbilgisi Güçlendirme Profili`;
  } else if (weakest === 'listening') {
    profileTitle = `${tier} İşitsel Anlama ve Hız Profili`;
  }

  const weakNames = prioritySkills.map((s) => SKILL_LABELS[s]).join(' ve ');
  const skippedNote =
    params.skippedListening || params.skippedSpeaking
      ? ' Atladığın sesli/konuşma bölümleri puanını düşürmedi; müsait olduğunda tekrar pratiğinde açabilirsin.'
      : '';

  const profileSummary = `${tier} seviyesinde yerleştin. AURA-SRS algoritması özellikle ${weakNames} alanlarındaki kartların tekrar sıklığını artırarak kalıcılığı en üst düzeye çıkaracak.${skippedNote}`;

  return {
    tier,
    overallScore,
    skillScores,
    skippedListening: params.skippedListening,
    skippedSpeaking: params.skippedSpeaking,
    answeredCount: params.answeredCount,
    correctCount: params.correctCount,
    profileTitle,
    profileSummary,
    prioritySkills,
    completedAt: Date.now(),
  };
}
