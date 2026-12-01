import React, { useState } from 'react';
import { Award, CheckCircle2, Headphones, Mic, Play } from 'lucide-react';
import {
  PLACEMENT_QUESTIONS,
  PlacementQuestion,
  pickAdaptiveQuestion,
} from '../data/placementData';
import { buildPlacementProfile, tierIndex } from '../engine/memoryEngine';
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
  const [questionCountTarget, setQuestionCountTarget] = useState<16 | 22>(16);
  const [skipAllListening, setSkipAllListening] = useState(false);
  const [skipAllSpeaking, setSkipAllSpeaking] = useState(false);

  const [currentQuestion, setCurrentQuestion] =
    useState<PlacementQuestion | null>(null);
  const [askedIds, setAskedIds] = useState<string[]>([]);
  const [targetWeight, setTargetWeight] = useState<number>(4);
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
  const [skippedListening, setSkippedListening] = useState(false);
  const [skippedSpeaking, setSkippedSpeaking] = useState(false);
  const [latestResult, setLatestResult] = useState<PlacementResult | null>(
    existingPlacement
  );

  const startTest = () => {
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
    setSkillCorrect({ ...emptyCounts });
    setSkillTotal({ ...emptyCounts });
    setTierPoints(0);
    setMaxTierPoints(0);
    setAnsweredCount(0);
    setCorrectCount(0);
    setSkippedListening(skipAllListening);
    setSkippedSpeaking(skipAllSpeaking);
    setStage('running');
  };

  const handleQuestionComplete = (res: {
    correct: boolean;
    skipped?: boolean;
    skill: SkillKey;
  }) => {
    if (!currentQuestion) return;

    const nextSkillTotal = { ...skillTotal };
    const nextSkillCorrect = { ...skillCorrect };
    let nextTierPoints = tierPoints;
    let nextMaxTierPoints = maxTierPoints;
    let nextAnswered = answeredCount;
    let nextCorrect = correctCount;
    let nextSkipListen = skippedListening;
    let nextSkipSpeak = skippedSpeaking;
    let nextTargetWeight = targetWeight;

    if (res.skipped) {
      if (currentQuestion.kind === 'listening') nextSkipListen = true;
      if (currentQuestion.kind === 'speaking') nextSkipSpeak = true;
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
    setSkippedListening(nextSkipListen);
    setSkippedSpeaking(nextSkipSpeak);
    setTargetWeight(nextTargetWeight);

    if (askedIds.length < questionCountTarget) {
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
    });
    setLatestResult(profile);
    onFinishPlacement(profile, askedIds);
    setStage('result');
  };

  if (stage === 'intro') {
    const unseenRemaining = PLACEMENT_QUESTIONS.filter(
      (q) => !seenPlacementIds.includes(q.id)
    ).length;

    return (
      <div className="stage-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div>
          <h1 className="h1-hero">Adaptif Seviye ve Profil Analizi</h1>
          <p className="body-text">
            {PLACEMENT_QUESTIONS.length} soruluk havuzdan her oturumda daha önce görmediğin yeni sorular seçilir. Verdiğin yanıtlara göre zorluk seviyesi anlık ayarlanır ve A1 ile C1 High arası 11 basamaktan birine yerleşirsin.
          </p>
        </div>

        <div className="hairline-divider" />

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <strong style={{ fontSize: 'var(--text-body)' }}>Test Derinliği</strong>
          <div className="nav-segmented" style={{ width: 'fit-content' }}>
            <button
              type="button"
              className={`nav-tab tabular ${questionCountTarget === 16 ? 'active' : ''}`}
              onClick={() => setQuestionCountTarget(16)}
            >
              Standart (16 Soru)
            </button>
            <button
              type="button"
              className={`nav-tab tabular ${questionCountTarget === 22 ? 'active' : ''}`}
              onClick={() => setQuestionCountTarget(22)}
            >
              Derinlemesine (22 Soru)
            </button>
          </div>
          <span className="small-text tabular">
            Havuzda henüz çözülmemiş {unseenRemaining} / {PLACEMENT_QUESTIONS.length} özgün soru hazır.
          </span>
        </div>

        <div
          className="inset-band"
          style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}
        >
          <strong style={{ fontSize: 'var(--text-body)' }}>
            Bulunduğun ortama göre ses ayarları
          </strong>
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={skipAllListening}
              onChange={(e) => setSkipAllListening(e.target.checked)}
              style={{ width: 18, height: 18, accentColor: 'var(--accent)' }}
            />
            <Headphones size={18} />
            <span>Şu an dinleme yapamıyorum (Dinleme sorularını atla)</span>
          </label>
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={skipAllSpeaking}
              onChange={(e) => setSkipAllSpeaking(e.target.checked)}
              style={{ width: 18, height: 18, accentColor: 'var(--accent)' }}
            />
            <Mic size={18} />
            <span>Şu an konuşamıyorum (Telaffuz sorularını atla)</span>
          </label>
          <p className="small-text">
            Test sırasında da herhangi bir dinleme veya konuşma sorusunu puan kaybı yaşamadan tek dokunuşla atlayabilirsin.
          </p>
        </div>

        <div>
          <button type="button" className="btn-primary" onClick={startTest}>
            <Play size={18} />
            Seviye Testini Başlat
          </button>
        </div>
      </div>
    );
  }

  if (stage === 'running' && currentQuestion) {
    const progressPct = Math.round((askedIds.length / questionCountTarget) * 100);

    return (
      <div className="stage-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            flexWrap: 'wrap',
          }}
        >
          <span className="small-text tabular" style={{ fontWeight: 700 }}>
            Soru {askedIds.length} / {questionCountTarget} · {SKILL_LABELS[currentQuestion.skill]}
          </span>
          <span className="small-text tabular" style={{ fontWeight: 700, color: 'var(--cobalt)' }}>
            Adaptif Düzey: {currentQuestion.tier}
          </span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progressPct}%` }} />
        </div>

        <ExerciseRunner
          exercise={currentQuestion}
          soundEnabled={soundEnabled}
          allowSkipAudio={true}
          onComplete={handleQuestionComplete}
        />
      </div>
    );
  }

  const result = latestResult!;
  const skills: SkillKey[] = ['vocabulary', 'grammar', 'listening', 'speaking', 'reading'];

  return (
    <div className="stage-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      <div className="editorial-split">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <h1 className="h1-hero" style={{ color: 'var(--accent)', marginBottom: 0 }}>
            {result.tier}
          </h1>
          <h2 className="h2-section" style={{ marginBottom: 0 }}>
            {result.profileTitle}
          </h2>
          <p className="body-text">{result.profileSummary}</p>
          <div
            className="inset-band tabular"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.6rem',
              fontWeight: 800,
              width: 'fit-content',
              marginTop: '0.35rem',
            }}
          >
            <Award size={20} color="var(--amber)" />
            Genel Skor: %{result.overallScore} ({result.correctCount} / {result.answeredCount} doğru)
          </div>
        </div>

        <div className="inset-band" style={{ padding: '1.25rem' }}>
          <SkillRadarChart skillScores={result.skillScores} />
        </div>
      </div>

      <div className="hairline-divider" />

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
        <h3 style={{ margin: 0, fontSize: 'var(--text-body)', fontWeight: 700 }}>
          5 Boyutlu Beceri Analizi
        </h3>
        {skills.map((s) => {
          const val = result.skillScores[s];
          const skipped = val < 0;
          return (
            <div key={s} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 'var(--text-sm)',
                  fontWeight: 600,
                }}
              >
                <span>{SKILL_LABELS[s]}</span>
                <span className="tabular">
                  {skipped ? 'Atlandı (Puan dışı)' : `%${val}`}
                </span>
              </div>
              <div className="progress-track" style={{ height: '10px' }}>
                <div
                  className="progress-fill"
                  style={{
                    width: `${skipped ? 0 : val}%`,
                    backgroundColor:
                      val >= 75
                        ? 'var(--accent)'
                        : val >= 45
                        ? 'var(--cobalt)'
                        : 'var(--amber)',
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem' }}>
        <button type="button" className="btn-primary" onClick={onGoToPath}>
          <CheckCircle2 size={18} />
          Kişisel Ders Yoluma Git
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => setStage('intro')}
        >
          Yeni Sorularla Tekrar Ölç
        </button>
      </div>
    </div>
  );
};
