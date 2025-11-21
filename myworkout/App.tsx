
import React, { useState, useEffect } from 'react';
import { Navigation } from './components/Navigation';
import { Dashboard } from './components/Dashboard';
import { ActiveWorkout } from './components/ActiveWorkout';
import { ProgressView } from './components/ProgressView';
import { AICoach } from './components/AICoach';
import { WorkoutManager } from './components/WorkoutManager';
import { Onboarding } from './components/Onboarding';
import { WorkoutPlan, WorkoutSession, BodyStatLog, UserProfile } from './types';

// Constants for LocalStorage Keys
const STORAGE_KEYS = {
  PROFILE: 'tokyofit_profile',
  PLANS: 'tokyofit_plans',
  HISTORY: 'tokyofit_history',
  BODY_STATS: 'tokyofit_stats'
};

const App: React.FC = () => {
  // --- Persistence Initialization ---
  const loadFromStorage = <T,>(key: string, fallback: T): T => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : fallback;
    } catch (e) {
      console.error(`Error loading ${key}`, e);
      return fallback;
    }
  };

  // --- State ---
  // 1. User Profile
  const [userProfile, setUserProfile] = useState<UserProfile | null>(() => 
    loadFromStorage<UserProfile | null>(STORAGE_KEYS.PROFILE, null)
  );

  // 2. Body Stats
  const [bodyStatsHistory, setBodyStatsHistory] = useState<BodyStatLog[]>(() => 
    loadFromStorage<BodyStatLog[]>(STORAGE_KEYS.BODY_STATS, [])
  );

  // 3. Workout Plans
  const [myPlans, setMyPlans] = useState<WorkoutPlan[]>(() => 
    loadFromStorage<WorkoutPlan[]>(STORAGE_KEYS.PLANS, [])
  );

  // 4. Workout History
  const [workoutHistory, setWorkoutHistory] = useState<WorkoutSession[]>(() => 
    loadFromStorage<WorkoutSession[]>(STORAGE_KEYS.HISTORY, [])
  );

  // UI State
  const [currentView, setCurrentView] = useState('dashboard');
  const [isWorkoutActive, setIsWorkoutActive] = useState(false);
  const [activeSession, setActiveSession] = useState<WorkoutSession | null>(null);

  // --- Persistence Effects ---
  useEffect(() => {
    if (userProfile) localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BODY_STATS, JSON.stringify(bodyStatsHistory));
  }, [bodyStatsHistory]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PLANS, JSON.stringify(myPlans));
  }, [myPlans]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(workoutHistory));
  }, [workoutHistory]);


  // --- Handlers ---

  const handleOnboardingComplete = (profile: UserProfile, initialStats: BodyStatLog) => {
    setUserProfile(profile);
    setBodyStatsHistory([initialStats]);
    // Default plans removed. User starts fresh.
  };

  const handleSavePlan = (newPlan: WorkoutPlan) => {
    setMyPlans([...myPlans, newPlan]);
    setCurrentView('workout'); 
  };

  const handleDeletePlan = (id: string) => {
    setMyPlans(myPlans.filter(p => p.id !== id));
  };

  const handleUpdateBodyStats = (weight: number, bodyFat?: number) => {
    const newLog: BodyStatLog = {
      date: new Date().toISOString(),
      weight,
      bodyFat
    };
    setBodyStatsHistory([...bodyStatsHistory, newLog]);
    
    if (userProfile) {
      setUserProfile({ ...userProfile, weightKg: weight });
    }
  };

  const startWorkoutFromPlan = (plan: WorkoutPlan) => {
    const newSession: WorkoutSession = {
      id: Date.now().toString(),
      title: plan.name,
      date: new Date().toISOString(),
      status: 'in-progress',
      exercises: plan.exercises.map(ex => {
        const targetRepsMatch = ex.reps.toString().match(/\d+/);
        const targetReps = targetRepsMatch ? parseInt(targetRepsMatch[0]) : 0;

        return {
          id: `ex-${Date.now()}-${Math.random()}`,
          name: ex.name,
          targetMuscle: 'General',
          restSeconds: ex.restSeconds,
          sets: Array.from({ length: ex.sets }).map((_, i) => ({
            id: `set-${i}`,
            reps: targetReps, 
            weight: 0,
            completed: false
          }))
        };
      })
    };
    setActiveSession(newSession);
    setIsWorkoutActive(true);
  };

  const handleFinishWorkout = (completedSession: WorkoutSession) => {
    const finalizedSession = {
      ...completedSession,
      status: 'completed' as const,
      date: new Date().toISOString()
    };
    setWorkoutHistory([...workoutHistory, finalizedSession]);
    setIsWorkoutActive(false);
    setActiveSession(null);
    setCurrentView('progress');
  };

  // --- Render Logic ---

  if (!userProfile) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  const language = userProfile.language || 'en';

  const renderView = () => {
    if (isWorkoutActive) {
      return (
        <ActiveWorkout 
          workout={activeSession} 
          onFinish={handleFinishWorkout} 
        />
      );
    }

    switch (currentView) {
      case 'dashboard':
        return (
          <Dashboard 
            onStartWorkout={startWorkoutFromPlan} 
            plans={myPlans}
            onNavigateToPlans={() => setCurrentView('workout')}
            bodyStats={bodyStatsHistory}
            onUpdateBodyStats={handleUpdateBodyStats}
            userHeight={userProfile.heightCm}
            userName={userProfile.name}
            workoutHistory={workoutHistory}
            language={language}
          />
        );
      case 'workout':
        return (
          <WorkoutManager 
            plans={myPlans} 
            onSavePlan={handleSavePlan} 
            onDeletePlan={handleDeletePlan} 
            language={language}
          />
        );
      case 'progress':
        return <ProgressView history={workoutHistory} plans={myPlans} language={language} />;
      case 'ai-coach':
        return <AICoach userProfile={userProfile} />;
      default:
        return (
           <Dashboard 
            onStartWorkout={startWorkoutFromPlan} 
            plans={myPlans}
            onNavigateToPlans={() => setCurrentView('workout')}
            bodyStats={bodyStatsHistory}
            onUpdateBodyStats={handleUpdateBodyStats}
            userHeight={userProfile.heightCm}
            userName={userProfile.name}
            workoutHistory={workoutHistory}
            language={language}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#1a1b26] text-[#a9b1d6] font-sans selection:bg-[#7aa2f7] selection:text-[#1a1b26]">
      <div className="max-w-md mx-auto min-h-screen relative bg-[#1a1b26] shadow-2xl overflow-hidden flex flex-col">
        
        <main className="flex-1 overflow-y-auto scrollbar-hide px-4 pt-6">
          {renderView()}
        </main>

        {!isWorkoutActive && (
          <Navigation 
            currentTab={currentView} 
            onTabChange={setCurrentView} 
            language={language}
          />
        )}
      </div>
      
      {/* Background Ambient */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-[-1] overflow-hidden">
         <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-[#7aa2f7]/5 blur-[100px]" />
         <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-[#bb9af7]/5 blur-[100px]" />
      </div>
    </div>
  );
};

export default App;
