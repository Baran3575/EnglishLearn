import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Headphones, Mic, Play } from 'lucide-react';
import { PLACEMENT_QUESTIONS } from '../data/placementData';
import { buildPlacementProfile } from '../engine/memoryEngine';
import { PlacementResult, SKILL_LABELS, SkillKey } from '../types/learning';
import { ExerciseRunner } from './ExerciseRunner';

interface PlacementTestViewProps {
  soundEnabled: boolean;
  existingPlacement: PlacementResult | null;
  onFinishPlacement: (result: PlacementResult) => void;
  onGoToPath: () => void;
}

export const PlacementTestView: React.FC<PlacementTestViewProps> = ({
  soundEnabled,
  existingPlacement,
  onFinishPlacement,
  onGoToPath,
}) => {
  const [stage, setStage] = useState<'intro' | 'running' | 'result'>(
    existingPlacement ? 'result' : 'intro'
  );
  const [skipAllListening, setSkipAllListening] = useState(false);
  const [skipAllSpeaking, setSkipAllSpeaking] = useState(false);

  const [currentIndex, setCurrentIndex] = useState(0);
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

  const activeQuestions = useMemo(() => {
    return PLACEMENT_QUESTIONS.filter((q) => {
      if (skipAllListening && q.kind === 'listening') return false;
      if (skipAllSpeaking && q.kind === 'speaking') return false;
      return true;
    });
  }, [skipAllListening, skipAllSpeaking]);

  const startTest = () => {
    setCurrentIndex(0);
    setSkillCorrect({
      vocabulary: 0,
      grammar: 0,
      listening: 0,
      speaking: 0,
      reading: 0,
    });
    setSkillTotal({
      vocabulary: 0,
      grammar: 0,
      listening: 0,
      speaking: 0,
      reading: 0,
    });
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
    const q = activeQuestions[currentIndex];
    const nextSkillTotal = { ...skillTotal };
    const nextSkillCorrect = { ...skillCorrect };
    let nextTierPoints = tierPoints;
    let nextMaxTierPoints = maxTierPoints;
    let nextAnswered = answeredCount;
    let nextCorrect = correctCount;
    let nextSkipListen = skippedListening;
    let nextSkipSpeak = skippedSpeaking;

    if (res.skipped) {
      if (q.kind === 'listening') nextSkipListen = true;
      if (q.kind === 'speaking') nextSkipSpeak = true;
    } else {
      nextSkillTotal[res.skill] += 1;
      nextMaxTierPoints += q.tierWeight;
      nextAnswered += 1;
      if (res.correct) {
        nextSkillCorrect[res.skill] += 1;
        nextTierPoints += q.tierWeight;
        nextCorrect += 1;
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

    if (currentIndex + 1 < activeQuestions.length) {
      setCurrentIndex(currentIndex + 1);
    } else {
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
      onFinishPlacement(profile);
      setStage('result');
    }
  };

  if (stage === 'intro') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <h1 className="h1-hero">Seviyeni ve Öğrenme Profilini Keşfet</h1>
            <p className="body-text">
              Bu çok boyutlu test seni A1’den C1 High’a kadar 11 hassas seviyeden birine yerleştirir ve kelime, dilbilgisi, dinleme, telaffuz ve okuma profilini çıkarır.
            </p>
          </div>

          <div
            className="surface-tint"
            style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}
          >
            <strong style={{ fontSize: 'var(--text-body)' }}>
              Ortamına göre test seçenekleri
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
              Not: Test sırasında da herhangi bir dinleme veya konuşma sorusunu puan kaybı yaşamadan tek dokunuşla atlayabilirsin.
            </p>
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

  if (stage === 'running') {
    const q = activeQuestions[currentIndex];
    const progressPct = Math.round(
      ((currentIndex + 1) / activeQuestions.length) * 100
    );

    return (
      <div className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <span className="small-text tabular" style={{ fontWeight: 700 }}>
            Soru {currentIndex + 1} / {activeQuestions.length} · {SKILL_LABELS[q.skill]}
          </span>
          <span className="small-text tabular" style={{ fontWeight: 700 }}>
            Hedef Düzey: {q.tier}
          </span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progressPct}%` }} />
        </div>

        <ExerciseRunner
          exercise={q}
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div>
            <h1 className="h1-hero" style={{ color: 'var(--accent)' }}>
              {result.tier}
            </h1>
            <h2 className="h2-section">{result.profileTitle}</h2>
            <p className="body-text">{result.profileSummary}</p>
          </div>
          <div
            className="surface-tint tabular"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem',
              fontWeight: 800,
              fontSize: '1.125rem',
            }}
          >
            <Award size={24} color="var(--amber)" />
            Genel Skor: %{result.overallScore}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <h3 style={{ margin: 0, fontSize: 'var(--text-body)', fontWeight: 700 }}>
            Beceri Dağılımın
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

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', paddingTop: '0.5rem' }}>
          <button type="button" className="btn-primary" onClick={onGoToPath}>
            <CheckCircle2 size={18} />
            Kişisel Ders Yoluma Git
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setStage('intro')}
          >
            Testi Yeniden Yap
          </button>
        </div>
      </div>
    </div>
  );
};
