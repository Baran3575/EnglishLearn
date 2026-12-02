import React, { useEffect, useLayoutEffect, useState } from 'react';
import {
  Brain,
  Compass,
  Flame,
  GraduationCap,
  Moon,
  Sun,
  User,
} from 'lucide-react';
import { LearningPathView } from './components/LearningPathView';
import { PlacementTestView } from './components/PlacementTestView';
import { ProfileView } from './components/ProfileView';
import { ReviewDeckView } from './components/ReviewDeckView';
import { ALL_PLACEMENT_QUESTIONS } from './data/placementData';
import { createMemoryCard, reviewMemoryCard } from './engine/memoryEngine';
import {
  stopActiveRecognition,
  stopSpeech,
  suspendAudioContext,
} from './engine/speechEngine';
import { syncThemeChrome } from './engine/themeChrome';
import {
  ExerciseItem,
  LearnerState,
  PersonalizedLesson,
  PlacementResult,
} from './types/learning';

type TabKey = 'learn' | 'placement' | 'review' | 'profile';

const STORAGE_KEY = 'peraling_learner_v3';

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function getInitialState(): LearnerState {
  const today = todayIsoDate();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LearnerState;
      const base: LearnerState = {
        ...parsed,
        seenPlacementIds: parsed.seenPlacementIds ?? [],
        placementHistory: parsed.placementHistory ?? [],
      };
      if (base.lastActiveDate !== today) {
        const yesterday = new Date(Date.now() - 86400000)
          .toISOString()
          .slice(0, 10);
        const keptStreak =
          base.lastActiveDate === yesterday ? base.streakDays : 0;
        return {
          ...base,
          todayXp: 0,
          streakDays: keptStreak,
          lastActiveDate: today,
        };
      }
      return base;
    }
  } catch {
    // Fallback to default state
  }

  return {
    theme: 'dark',
    soundEnabled: true,
    xp: 0,
    streakDays: 0,
    dailyGoalXp: 60,
    todayXp: 0,
    lastActiveDate: today,
    completedLessonIds: [],
    seenPlacementIds: [],
    placement: null,
    placementHistory: [],
    memoryDeck: {},
  };
}

export const App: React.FC = () => {
  const [learner, setLearner] = useState<LearnerState>(getInitialState);
  const [activeTab, setActiveTab] = useState<TabKey>(() =>
    getInitialState().placement ? 'learn' : 'placement'
  );

  useLayoutEffect(() => {
    syncThemeChrome(learner.theme);
  }, [learner.theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(learner));
    } catch {
      // Ignore storage quota errors
    }
  }, [learner]);

  useEffect(() => {
    stopSpeech();
    stopActiveRecognition();
  }, [activeTab]);

  useEffect(() => {
    if (!learner.soundEnabled) {
      stopSpeech();
      stopActiveRecognition();
      suspendAudioContext();
    }
  }, [learner.soundEnabled]);

  useEffect(() => {
    return () => {
      stopSpeech();
      stopActiveRecognition();
    };
  }, []);

  const handleSelectTab = (nextTab: TabKey) => {
    stopSpeech();
    stopActiveRecognition();
    setActiveTab(nextTab);
  };

  const handleToggleTheme = () => {
    setLearner((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const handleFinishPlacement = (
    result: PlacementResult,
    newlySeenIds: string[]
  ) => {
    setLearner((prev) => {
      const mergedSeen = Array.from(
        new Set([...prev.seenPlacementIds, ...newlySeenIds])
      );
      const nextSeen =
        mergedSeen.length >= ALL_PLACEMENT_QUESTIONS.length - 16
          ? []
          : mergedSeen;

      return {
        ...prev,
        placement: result,
        placementHistory: [result, ...prev.placementHistory].slice(0, 12),
        seenPlacementIds: nextSeen,
        streakDays: Math.max(1, prev.streakDays),
        xp: prev.xp + 25,
        todayXp: prev.todayXp + 25,
      };
    });
  };

  const handleCompleteLesson = (params: {
    lesson: PersonalizedLesson;
    xpEarned: number;
    learnedTerms: Array<{ item: ExerciseItem; correct: boolean }>;
  }) => {
    setLearner((prev) => {
      const nextDeck = { ...prev.memoryDeck };
      const prioritySkills = prev.placement?.prioritySkills ?? [];

      for (const entry of params.learnedTerms) {
        const term = entry.item.memoryTerm;
        if (!term) continue;
        const existing = nextDeck[entry.item.id];
        if (existing) {
          nextDeck[entry.item.id] = reviewMemoryCard(
            existing,
            entry.correct ? 3 : 1,
            prioritySkills
          );
        } else {
          nextDeck[entry.item.id] = createMemoryCard({
            id: entry.item.id,
            en: term.en,
            tr: term.tr,
            phonetic: term.phonetic,
            exampleEn: term.exampleEn,
            exampleTr: term.exampleTr,
            tier: entry.item.tier,
            skill: entry.item.skill,
            initialCorrect: entry.correct,
            isWeakSkill: prioritySkills.includes(entry.item.skill),
          });
        }
      }

      const completed = prev.completedLessonIds.includes(params.lesson.id)
        ? prev.completedLessonIds
        : [...prev.completedLessonIds, params.lesson.id];

      return {
        ...prev,
        xp: prev.xp + params.xpEarned,
        todayXp: prev.todayXp + params.xpEarned,
        streakDays: Math.max(1, prev.streakDays),
        completedLessonIds: completed,
        memoryDeck: nextDeck,
      };
    });
  };

  const handleReviewCard = (cardId: string, grade: 1 | 2 | 3 | 4) => {
    setLearner((prev) => {
      const card = prev.memoryDeck[cardId];
      if (!card) return prev;
      const updated = reviewMemoryCard(
        card,
        grade,
        prev.placement?.prioritySkills ?? []
      );
      return {
        ...prev,
        xp: prev.xp + 5,
        todayXp: prev.todayXp + 5,
        memoryDeck: {
          ...prev.memoryDeck,
          [cardId]: updated,
        },
      };
    });
  };

  const handleResetAll = () => {
    stopSpeech();
    stopActiveRecognition();
    localStorage.removeItem(STORAGE_KEY);
    setLearner({
      theme: learner.theme,
      soundEnabled: true,
      xp: 0,
      streakDays: 0,
      dailyGoalXp: 60,
      todayXp: 0,
      lastActiveDate: todayIsoDate(),
      completedLessonIds: [],
      seenPlacementIds: [],
      placement: null,
      placementHistory: [],
      memoryDeck: {},
    });
    setActiveTab('placement');
  };

  const navItems: Array<{ key: TabKey; label: string; icon: React.ReactNode }> = [
    { key: 'learn', label: 'Öğren', icon: <Compass size={17} /> },
    { key: 'placement', label: 'Seviye Testi', icon: <GraduationCap size={17} /> },
    { key: 'review', label: 'Tekrar', icon: <Brain size={17} /> },
    { key: 'profile', label: 'Profil', icon: <User size={17} /> },
  ];

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <button
            type="button"
            className="brand-wordmark"
            onClick={() => handleSelectTab('learn')}
          >
            <span className="brand-mark">P</span>
            PeraLing
          </button>

          <nav className="nav-segmented topbar-nav" aria-label="Ana menü">
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`nav-tab ${activeTab === item.key ? 'active' : ''}`}
                onClick={() => handleSelectTab(item.key)}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>

          <div className="topbar-actions">
            <span className="stat-metric tabular" title="Günlük Seri">
              <Flame size={15} />
              {learner.streakDays}
            </span>
            <span className="stat-metric tabular" title="Toplam XP">
              {learner.xp} XP
            </span>
            <button
              type="button"
              className="icon-btn"
              onClick={handleToggleTheme}
              aria-label="Tema değiştir"
            >
              {learner.theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
          </div>
        </div>
      </header>

      <main className="main-stage">
        {activeTab === 'learn' && (
          <LearningPathView
            learner={learner}
            onStartPlacement={() => handleSelectTab('placement')}
            onCompleteLesson={handleCompleteLesson}
          />
        )}

        {activeTab === 'placement' && (
          <PlacementTestView
            soundEnabled={learner.soundEnabled}
            existingPlacement={learner.placement}
            seenPlacementIds={learner.seenPlacementIds}
            onFinishPlacement={handleFinishPlacement}
            onGoToPath={() => handleSelectTab('learn')}
          />
        )}

        {activeTab === 'review' && (
          <ReviewDeckView
            learner={learner}
            onReviewCard={handleReviewCard}
            onGoToPath={() => handleSelectTab('learn')}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            learner={learner}
            onChangeDailyGoal={(xp) =>
              setLearner((prev) => ({ ...prev, dailyGoalXp: xp }))
            }
            onToggleSound={() =>
              setLearner((prev) => {
                const nextSoundEnabled = !prev.soundEnabled;
                if (!nextSoundEnabled) {
                  stopSpeech();
                  stopActiveRecognition();
                  suspendAudioContext();
                }
                return {
                  ...prev,
                  soundEnabled: nextSoundEnabled,
                };
              })
            }
            onRetakePlacement={() => handleSelectTab('placement')}
            onResetAll={handleResetAll}
          />
        )}
      </main>

      <nav className="mobile-nav" aria-label="Mobil menü">
        {navItems.map((item) => (
          <button
            key={item.key}
            type="button"
            className={`mobile-nav-btn ${activeTab === item.key ? 'active' : ''}`}
            onClick={() => handleSelectTab(item.key)}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default App;
