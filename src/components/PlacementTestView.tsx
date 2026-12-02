import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Headphones, Mic, Play } from 'lucide-react';
import {
  ALL_PLACEMENT_QUESTIONS,
  PlacementQuestion,
  pickAdaptiveQuestion,
} from '../data/placementData';
import {
  buildPlacementProfile,
  shouldTriggerExtraRound,
  tierIndex,
} from '../engine/memoryEngine';
import { stopActiveRecognition, stopSpeech } from '../engine/speechEngine';
import { PlacementResult, SKILL_LABELS, SkillKey } from '../types/learning';
import { ExerciseRunner } from './ExerciseRunner';
import { SkillRadarChart } from './SkillRadarChart';

interface PlacementTestViewProps {
  soundEnabled: boolean;
  existingPlacement: PlacementResult | null;
  seenPlacementIds: string[];
  onFinishPlacement: (result: PlacementResult, newlySeenIds: string[]) => void;
  onGoToPath: () => void;
}

const BASE_QUESTION_COUNT = 16;
const EXTRA_QUESTION_COUNT = 15;

export const PlacementTestView: React.FC<PlacementTestViewProps> = ({
  soundEnabled,
  existingPlacement,
  seenPlacementIds,
  onFinishPlacement,
  onGoToPath,
}) => {
  const [stage, setStage] = useState<'intro' | 'running' | 'result'>(
    existingPlacement ? 'result' : 'intro'
  );
  const [skipAllListening, setSkipAllListening] = useState(false);
  const [skipAllSpeaking, setSkipAllSpeaking] = useState(false);

  const [currentQuestion, setCurrentQuestion] =
    useState<PlacementQuestion | null>(null);
  const [askedIds, setAskedIds] = useState<string[]>([]);
  const [targetWeight, setTargetWeight] = useState<number>(4);
  const [totalTarget, setTotalTarget] = useState<number>(BASE_QUESTION_COUNT);
  const [usedExtraRound, setUsedExtraRound] = useState(false);

  const [skillCorrect, setSkillCorrect] = useState<Record<SkillKey, number>>({
    vocabulary: 0,
    grammar: 0,
    listening: 0,
    speaking: 0,
    reading: 0,
  });
  const [skillTotal, setSkillTotal] = useState<Record<SkillKey, number>>({
    vocabulary: 0,
    grammar: 0,
    listening: 0,
    speaking: 0,
    reading: 0,
  });
  const [tierPoints, setTierPoints] = useState(0);
  const [maxTierPoints, setMaxTierPoints] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [unknownCount, setUnknownCount] = useState(0);
  const [skippedListening, setSkippedListening] = useState(false);
  const [skippedSpeaking, setSkippedSpeaking] = useState(false);
  const [latestResult, setLatestResult] = useState<PlacementResult | null>(
    existingPlacement
  );

  useEffect(() => {
    stopSpeech();
    stopActiveRecognition();
    return () => {
      stopSpeech();
      stopActiveRecognition();
    };
  }, [stage, currentQuestion?.id]);

  const startTest = () => {
    stopSpeech();
    stopActiveRecognition();
    const startWeight = existingPlacement
      ? Math.max(1, tierIndex(existingPlacement.tier) + 1)
      : 4;
    const emptyCounts: Record<SkillKey, number> = {
      vocabulary: 0,
      grammar: 0,
      listening: 0,
      speaking: 0,
      reading: 0,
    };

    const first = pickAdaptiveQuestion({
      targetWeight: startWeight,
      askedInSession: [],
      seenHistoryIds: seenPlacementIds,
      skipListening: skipAllListening,
      skipSpeaking: skipAllSpeaking,
      skillCounts: emptyCounts,
    });

    setAskedIds(first ? [first.id] : []);
    setCurrentQuestion(first);
    setTargetWeight(startWeight);
    setTotalTarget(BASE_QUESTION_COUNT);
    setUsedExtraRound(false);
    setSkillCorrect({ ...emptyCounts });
    setSkillTotal({ ...emptyCounts });
    setTierPoints(0);
    setMaxTierPoints(0);
    setAnsweredCount(0);
    setCorrectCount(0);
    setUnknownCount(0);
    setSkippedListening(skipAllListening);
    setSkippedSpeaking(skipAllSpeaking);
    setStage('running');
  };

  const handleQuestionComplete = (res: {
    correct: boolean;
    skipped?: boolean;
    unknown?: boolean;
    skill: SkillKey;
  }) => {
    stopSpeech();
    stopActiveRecognition();
    if (!currentQuestion) return;

    const nextSkillTotal = { ...skillTotal };
    const nextSkillCorrect = { ...skillCorrect };
    let nextTierPoints = tierPoints;
    let nextMaxTierPoints = maxTierPoints;
    let nextAnswered = answeredCount;
    let nextCorrect = correctCount;
    let nextUnknown = unknownCount;
    let nextSkipListen = skippedListening;
    let nextSkipSpeak = skippedSpeaking;
    let nextTargetWeight = targetWeight;

    if (res.skipped) {
      if (currentQuestion.kind === 'listening') nextSkipListen = true;
      if (currentQuestion.kind === 'speaking') nextSkipSpeak = true;
    } else if (res.unknown) {
      nextSkillTotal[res.skill] += 1;
      nextMaxTierPoints += currentQuestion.tierWeight;
      nextAnswered += 1;
      nextUnknown += 1;
      nextTargetWeight = Math.max(1, targetWeight - 1.35);
    } else {
      nextSkillTotal[res.skill] += 1;
      nextMaxTierPoints += currentQuestion.tierWeight;
      nextAnswered += 1;
      if (res.correct) {
        nextSkillCorrect[res.skill] += 1;
        nextTierPoints += currentQuestion.tierWeight;
        nextCorrect += 1;
        nextTargetWeight = Math.min(11, targetWeight + 1.25);
      } else {
        nextTargetWeight = Math.max(1, targetWeight - 1.05);
      }
    }

    setSkillTotal(nextSkillTotal);
    setSkillCorrect(nextSkillCorrect);
    setTierPoints(nextTierPoints);
    setMaxTierPoints(nextMaxTierPoints);
    setAnsweredCount(nextAnswered);
    setCorrectCount(nextCorrect);
    setUnknownCount(nextUnknown);
    setSkippedListening(nextSkipListen);
    setSkippedSpeaking(nextSkipSpeak);
    setTargetWeight(nextTargetWeight);

    let activeLimit = totalTarget;
    let extraTriggered = usedExtraRound;

    if (
      askedIds.length === BASE_QUESTION_COUNT &&
      !usedExtraRound &&
      shouldTriggerExtraRound({
        skillCorrect: nextSkillCorrect,
        skillTotal: nextSkillTotal,
        tierPoints: nextTierPoints,
        maxTierPoints: nextMaxTierPoints,
        unknownCount: nextUnknown,
      })
    ) {
      activeLimit = BASE_QUESTION_COUNT + EXTRA_QUESTION_COUNT;
      extraTriggered = true;
      setTotalTarget(activeLimit);
      setUsedExtraRound(true);
    }

    if (askedIds.length < activeLimit) {
      const nextQ = pickAdaptiveQuestion({
        targetWeight: nextTargetWeight,
        askedInSession: askedIds,
        seenHistoryIds: seenPlacementIds,
        skipListening: nextSkipListen,
        skipSpeaking: nextSkipSpeak,
        skillCounts: nextSkillTotal,
      });

      if (nextQ) {
        setAskedIds((prev) => [...prev, nextQ.id]);
        setCurrentQuestion(nextQ);
        return;
      }
    }

    const profile = buildPlacementProfile({
      skillCorrect: nextSkillCorrect,
      skillTotal: nextSkillTotal,
      tierPoints: nextTierPoints,
      maxTierPoints: nextMaxTierPoints,
      skippedListening: nextSkipListen,
      skippedSpeaking: nextSkipSpeak,
      answeredCount: nextAnswered,
      correctCount: nextCorrect,
      unknownCount: nextUnknown,
      usedExtraRound: extraTriggered,
    });
    setLatestResult(profile);
    onFinishPlacement(profile, askedIds);
    setStage('result');
  };

  if (stage === 'intro') {
    const unseenRemaining = ALL_PLACEMENT_QUESTIONS.filter(
      (q) => !seenPlacementIds.includes(q.id)
    ).length;

    return (
      <div className="view-fit">
        <div key="placement-intro" className="stage-panel fill-pane motion-enter">
          <div className="scroll-pane" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <h1 className="h1-hero">Adaptif Seviye Belirleme</h1>
              <p className="body-text" style={{ marginTop: '0.4rem' }}>
                {ALL_PLACEMENT_QUESTIONS.length} soruluk IELTS, TOEFL ve CEFR uyumlu havuzdan her oturumda yeni sorular seçilir. Sınırda kalan durumlarda 15 ek netleştirme sorusu otomatik devreye girer.
              </p>
            </div>

            <div className="metrics-strip">
              <div className="inset-band">
                <div className="small-text">Soru Havuzu</div>
                <strong className="metric-value tabular">{ALL_PLACEMENT_QUESTIONS.length}</strong>
              </div>
              <div className="inset-band">
                <div className="small-text">Çözülmemiş</div>
                <strong className="metric-value tabular">{unseenRemaining}</strong>
              </div>
              <div className="inset-band">
                <div className="small-text">Temel Tur</div>
                <strong className="metric-value tabular">{BASE_QUESTION_COUNT} Soru</strong>
              </div>
              <div className="inset-band">
                <div className="small-text">Ek Netleştirme</div>
                <strong className="metric-value tabular">+{EXTRA_QUESTION_COUNT} Soru</strong>
              </div>
            </div>

            <div className="inset-band" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <strong style={{ fontSize: 'var(--text-sm)' }}>Ortam Ayarları</strong>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  className="pref-checkbox"
                  checked={skipAllListening}
                  onChange={(e) => setSkipAllListening(e.target.checked)}
                />
                <Headphones size={17} />
                <span className="small-text" style={{ color: 'var(--ink)' }}>
                  Şu an dinleme yapamıyorum (Dinleme sorularını atla)
                </span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  className="pref-checkbox"
                  checked={skipAllSpeaking}
                  onChange={(e) => setSkipAllSpeaking(e.target.checked)}
                />
                <Mic size={17} />
                <span className="small-text" style={{ color: 'var(--ink)' }}>
                  Şu an konuşamıyorum (Telaffuz sorularını atla)
                </span>
              </label>
              <p className="small-text">
                Test sırasında bilmediğin sorularda tahmin yürütmek yerine "Bilmiyorum" butonunu kullanabilirsin.
              </p>
            </div>
          </div>

          <div>
            <button type="button" className="btn-primary" onClick={startTest}>
              <Play size={18} />
              Seviye Testini Başlat
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (stage === 'running' && currentQuestion) {
    const progressPct = Math.round((askedIds.length / totalTarget) * 100);

    return (
      <div className="view-fit">
        <div key="placement-running" className="stage-panel fill-pane motion-enter">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', flexShrink: 0 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                flexWrap: 'wrap',
              }}
            >
              <span className="small-text tabular" style={{ fontWeight: 700, color: 'var(--ink)' }}>
                Soru {askedIds.length} / {totalTarget} · {SKILL_LABELS[currentQuestion.skill]}
                {usedExtraRound ? ' (Ek 15 Netleştirme)' : ''}
              </span>
              <span className="small-text tabular" style={{ fontWeight: 700 }}>
                {currentQuestion.examTag ?? currentQuestion.tier}
              </span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>

          <ExerciseRunner
            exercise={currentQuestion}
            soundEnabled={soundEnabled}
            allowSkipAudio={true}
            allowDontKnow={true}
            onComplete={handleQuestionComplete}
          />
        </div>
      </div>
    );
  }

  const result = latestResult!;
  const skills: SkillKey[] = ['vocabulary', 'grammar', 'listening', 'speaking', 'reading'];

  return (
    <div className="view-fit">
      <div key="placement-result" className="stage-panel fill-pane motion-enter">
        <div className="scroll-pane" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="editorial-split">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <h1 className="h1-hero">{result.tier}</h1>
              <h2 className="h2-section">{result.profileTitle}</h2>
              <p className="small-text" style={{ color: 'var(--ink)' }}>
                {result.profileSummary}
              </p>
              <div
                className="inset-band tabular small-text"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  fontWeight: 700,
                  color: 'var(--ink)',
                  width: 'fit-content',
                  marginTop: '0.25rem',
                }}
              >
                <Award size={17} />
                IELTS {result.ieltsEstimate} · TOEFL {result.toeflEstimate} · %{result.overallScore}
              </div>
            </div>

            <div className="inset-band" style={{ padding: '0.65rem' }}>
              <SkillRadarChart skillScores={result.skillScores} />
            </div>
          </div>

          <div className="hairline-divider" />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            {skills.map((s) => {
              const val = result.skillScores[s];
              const skipped = val < 0;
              return (
                <div key={s} style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: 'var(--text-sm)',
                      fontWeight: 600,
                    }}
                  >
                    <span>{SKILL_LABELS[s]}</span>
                    <span className="tabular">{skipped ? 'Atlandı' : `%${val}`}</span>
                  </div>
                  <div className="progress-track" style={{ height: '7px' }}>
                    <div
                      className="progress-fill"
                      style={{ width: `${skipped ? 0 : val}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', flexShrink: 0 }}>
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              stopSpeech();
              stopActiveRecognition();
              onGoToPath();
            }}
          >
            <CheckCircle2 size={18} />
            Kişisel Derslere Git
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              stopSpeech();
              stopActiveRecognition();
              setStage('intro');
            }}
          >
            Yeni Sorularla Tekrar Ölç
          </button>
        </div>
      </div>
    </div>
  );
};
