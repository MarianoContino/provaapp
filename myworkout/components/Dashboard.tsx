
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Card } from './ui/Card';
import { Activity, Flame, Play, CalendarOff, ArrowRight, Scale, X, Sparkles, Footprints, Edit2, Pause, Smartphone } from 'lucide-react';
import { WorkoutPlan, DayOfWeek, BodyStatLog, WorkoutSession, Language } from '../types';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import { translations, getAiMessage } from '../utils/translations';

interface DashboardProps {
  onStartWorkout: (plan: WorkoutPlan) => void;
  plans: WorkoutPlan[];
  onNavigateToPlans: () => void;
  bodyStats: BodyStatLog[];
  onUpdateBodyStats: (weight: number, bodyFat?: number) => void;
  userHeight: number;
  userName?: string;
  workoutHistory?: WorkoutSession[];
  language: Language;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  onStartWorkout, 
  plans, 
  onNavigateToPlans,
  bodyStats,
  onUpdateBodyStats,
  userHeight,
  userName = "Athlete",
  workoutHistory = [],
  language = 'en'
}) => {
  const t = translations[language];
  const todayDate = new Date();
  const dayName = todayDate.toLocaleDateString('en-US', { weekday: 'short' }) as DayOfWeek;
  
  // Find plans scheduled for today
  const todaysPlan = plans.find(p => p.schedule.includes(dayName));
  
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [newWeight, setNewWeight] = useState('');
  const [newBodyFat, setNewBodyFat] = useState('');

  // --- Pedometer State ---
  const [steps, setSteps] = useState<number>(() => {
    const saved = localStorage.getItem('tokyofit_steps');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.date === new Date().toDateString()) {
        return parsed.count;
      }
    }
    return 0;
  });
  const [isTrackingSteps, setIsTrackingSteps] = useState(false);
  const [isEditingSteps, setIsEditingSteps] = useState(false);
  const [newStepsInput, setNewStepsInput] = useState('');

  // Pedometer Logic
  useEffect(() => {
    localStorage.setItem('tokyofit_steps', JSON.stringify({
      date: new Date().toDateString(),
      count: steps
    }));
  }, [steps]);

  useEffect(() => {
    let lastAcc = { x: 0, y: 0, z: 0 };
    let lastMag = 0;
    const threshold = 1.2; // Sensitivity

    const handleMotion = (event: DeviceMotionEvent) => {
      if (!isTrackingSteps || !event.accelerationIncludingGravity) return;
      
      const acc = event.accelerationIncludingGravity;
      const x = acc.x || 0;
      const y = acc.y || 0;
      const z = acc.z || 0;

      const mag = Math.sqrt(x*x + y*y + z*z) / 9.81; // Normalize to G
      const delta = Math.abs(mag - lastMag);

      if (delta > threshold) {
        setSteps(prev => prev + 1);
      }

      lastMag = mag;
    };

    if (isTrackingSteps) {
       window.addEventListener('devicemotion', handleMotion);
    }

    return () => {
      window.removeEventListener('devicemotion', handleMotion);
    };
  }, [isTrackingSteps]);

  const toggleStepTracking = async () => {
    if (!isTrackingSteps) {
      // iOS 13+ Permission Requirement
      // @ts-ignore
      if (typeof DeviceMotionEvent.requestPermission === 'function') {
        try {
          // @ts-ignore
          const permissionState = await DeviceMotionEvent.requestPermission();
          if (permissionState === 'granted') {
            setIsTrackingSteps(true);
          } else {
            alert('Permission required to count steps.');
          }
        } catch (e) {
          console.error(e);
        }
      } else {
        setIsTrackingSteps(true);
      }
    } else {
      setIsTrackingSteps(false);
    }
  };

  const saveManualSteps = () => {
    const val = parseInt(newStepsInput);
    if (!isNaN(val)) {
      setSteps(val);
    }
    setIsEditingSteps(false);
  };


  // --- End Pedometer State ---

  // Body Stats Calculations
  const currentStats = bodyStats.length > 0 ? bodyStats[bodyStats.length - 1] : { weight: 0, date: new Date().toISOString() };
  const startStats = bodyStats.length > 0 ? bodyStats[0] : { weight: 0, date: new Date().toISOString() };
  const weightDiff = currentStats.weight - startStats.weight;
  const isWeightLoss = weightDiff < 0;
  const bmi = currentStats.weight > 0 && userHeight > 0 
    ? (currentStats.weight / ((userHeight/100) ** 2)).toFixed(1) 
    : '--';

  // Chart Data
  const weightChartData = useMemo(() => {
    return bodyStats.slice(-15).map(stat => ({
      date: new Date(stat.date).toLocaleDateString(),
      weight: stat.weight
    }));
  }, [bodyStats]);

  // AI Motivational Logic
  const aiMessage = useMemo(() => {
    const isNewUser = workoutHistory.length === 0;
    let diffDays = 0;
    if (!isNewUser) {
      const lastWorkout = new Date(workoutHistory[workoutHistory.length - 1].date);
      diffDays = Math.floor((todayDate.getTime() - lastWorkout.getTime()) / (1000 * 3600 * 24));
    }
    return getAiMessage(language, diffDays, isNewUser);
  }, [workoutHistory, todayDate, language]);

  // Streak Calculation
  const streak = useMemo(() => {
      if (workoutHistory.length === 0) return 0;
      return workoutHistory.length; 
  }, [workoutHistory]);

  const handleSaveStats = () => {
    if (!newWeight) return;
    onUpdateBodyStats(Number(newWeight), newBodyFat ? Number(newBodyFat) : undefined);
    setIsUpdateModalOpen(false);
    setNewWeight('');
    setNewBodyFat('');
  };

  return (
    <div className="space-y-6 pb-24 animate-fade-in">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#c0caf5]">{t.welcome}, <span className="text-[#7aa2f7]">{userName}</span></h1>
          <p className="text-[#565f89] text-sm">{t.crushGoals}</p>
        </div>
        <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-[#7aa2f7] to-[#bb9af7] flex items-center justify-center text-[#1a1b26] font-bold text-lg shadow-[0_0_10px_rgba(122,162,247,0.3)]">
          {userName.charAt(0).toUpperCase()}
        </div>
      </header>

      {/* AI Insight Box */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-[#24283b] to-[#1a1b26] border border-[#7aa2f7]/30 p-5 shadow-lg">
        <div className="absolute top-0 right-0 -mt-2 -mr-2 w-20 h-20 bg-[#7aa2f7]/10 rounded-full blur-2xl"></div>
        <div className="relative z-10 flex gap-4 items-start">
           <div className="bg-[#7aa2f7]/20 p-2.5 rounded-lg text-[#7aa2f7] shrink-0">
             <Sparkles size={20} fill="currentColor" className="opacity-75"/>
           </div>
           <div>
             <h3 className="text-[#c0caf5] font-bold text-sm uppercase tracking-wider mb-1">{t.insightTitle}</h3>
             <p className="text-[#a9b1d6] text-sm leading-relaxed font-medium">
               "{aiMessage}"
             </p>
           </div>
        </div>
      </div>

      {/* Quick Stats Row - Pedometer & Streak */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="flex flex-col justify-between p-4 bg-[#1f2335] h-full min-h-[130px]">
          <div className="flex justify-between items-start w-full">
             <div className="bg-[#bb9af7]/20 p-2 rounded-full">
               <Footprints size={20} className="text-[#bb9af7]" />
             </div>
             <button onClick={() => { setIsEditingSteps(true); setNewStepsInput(steps.toString()); }} className="text-[#565f89] hover:text-[#c0caf5]">
               <Edit2 size={14} />
             </button>
          </div>
          
          {isEditingSteps ? (
             <div className="mt-2">
               <input 
                type="number" 
                value={newStepsInput}
                onChange={e => setNewStepsInput(e.target.value)}
                onBlur={saveManualSteps}
                onKeyDown={e => e.key === 'Enter' && saveManualSteps()}
                autoFocus
                className="w-full bg-[#1a1b26] border border-[#414868] rounded p-1 text-[#c0caf5] text-lg font-bold text-center outline-none"
               />
             </div>
          ) : (
             <div onClick={() => setIsEditingSteps(true)} className="mt-1 cursor-pointer">
               <span className="text-2xl font-bold text-[#c0caf5] block">{steps.toLocaleString()}</span>
               <span className="text-[10px] text-[#565f89] uppercase tracking-wider">{t.manualEntry}</span>
             </div>
          )}

          <button 
            onClick={toggleStepTracking}
            className={`mt-2 w-full py-1 rounded text-[10px] font-bold flex items-center justify-center gap-1 transition-colors ${isTrackingSteps ? 'bg-[#f7768e]/20 text-[#f7768e] animate-pulse' : 'bg-[#24283b] text-[#565f89] border border-[#414868]'}`}
          >
            {isTrackingSteps ? <Pause size={10} /> : <Play size={10} />}
            {isTrackingSteps ? t.stopTracking : t.startTracking}
          </button>
        </Card>

        <Card className="flex flex-col items-center justify-center p-4 bg-[#1f2335] h-full min-h-[130px]">
          <div className="bg-[#9ece6a]/20 p-2 rounded-full mb-2">
            <Flame size={20} className="text-[#9ece6a]" />
          </div>
          <span className="text-2xl font-bold text-[#c0caf5]">{streak}</span>
          <span className="text-xs text-[#565f89]">{t.workoutsDone}</span>
        </Card>
      </div>

      {/* Today's Plan Logic */}
      {todaysPlan ? (
        <Card title={t.todaySchedule} action={<span className="text-xs text-[#7aa2f7] font-medium px-2 py-1 bg-[#7aa2f7]/10 rounded">{dayName}</span>}>
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#414868] pb-3">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-lg bg-[#292e42] flex items-center justify-center">
                  <Activity size={20} className="text-[#f7768e]" />
                </div>
                <div>
                  <h4 className="font-medium text-[#c0caf5]">{todaysPlan.name}</h4>
                  <p className="text-xs text-[#565f89]">{todaysPlan.exercises.length} Exercises • ~{todaysPlan.exercises.length * 5 + 10} mins</p>
                </div>
              </div>
            </div>
            
            <button 
              onClick={() => onStartWorkout(todaysPlan)}
              className="w-full bg-[#7aa2f7] hover:bg-[#7aa2f7]/90 text-[#1a1b26] font-bold py-3 px-4 rounded-lg flex items-center justify-center space-x-2 transition-colors shadow-[0_0_15px_rgba(122,162,247,0.3)]"
            >
              <Play size={18} fill="currentColor" />
              <span>{t.startWorkout}</span>
            </button>
          </div>
        </Card>
      ) : (
        <Card>
          <div className="flex flex-col items-center text-center py-4">
            <div className="w-12 h-12 bg-[#24283b] rounded-full flex items-center justify-center mb-3">
               <CalendarOff className="text-[#565f89]" />
            </div>
            <h3 className="text-[#c0caf5] font-bold">{plans.length === 0 ? t.noPlans : t.restDay}</h3>
            <p className="text-xs text-[#565f89] mb-4 mt-1">
              {plans.length === 0 ? t.createPlan : `${t.restDay} - ${dayName}.`}
            </p>
            
            <button 
               onClick={onNavigateToPlans}
               className="text-sm text-[#7aa2f7] flex items-center gap-1 hover:underline"
            >
               {t.managePlans} <ArrowRight size={14}/>
            </button>
          </div>
        </Card>
      )}

      {/* Body Composition Tracker */}
      <Card 
        title={t.bodyComp} 
        action={
          <button 
            onClick={() => setIsUpdateModalOpen(true)}
            className="text-xs bg-[#bb9af7]/10 text-[#bb9af7] px-3 py-1.5 rounded-full hover:bg-[#bb9af7]/20 transition-colors"
          >
            {t.updateStats}
          </button>
        }
      >
        <div className="space-y-4">
          {/* Comparison Row */}
          <div className="flex items-center justify-between bg-[#1a1b26] p-3 rounded-lg border border-[#414868]">
             <div>
                <div className="text-[10px] text-[#565f89] uppercase">{t.start}</div>
                <div className="font-mono text-[#c0caf5]">{startStats.weight} <span className="text-xs">kg</span></div>
                <div className="text-[10px] text-[#565f89] mt-0.5">{new Date(startStats.date).toLocaleDateString(undefined, {month:'short', day:'numeric'})}</div>
             </div>
             <div className="flex flex-col items-center px-2">
                <ArrowRight size={14} className="text-[#565f89]" />
                <div className={`text-xs font-bold mt-1 ${isWeightLoss ? 'text-[#9ece6a]' : 'text-[#f7768e]'}`}>
                   {weightDiff > 0 ? '+' : ''}{weightDiff.toFixed(1)} kg
                </div>
             </div>
             <div className="text-right">
                <div className="text-[10px] text-[#7aa2f7] uppercase font-bold">{t.current}</div>
                <div className="font-mono text-white text-lg font-bold">{currentStats.weight} <span className="text-xs font-normal text-[#565f89]">kg</span></div>
                <div className="text-[10px] text-[#565f89] mt-0.5">Today</div>
             </div>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 gap-3">
             <div className="bg-[#24283b] p-3 rounded-lg border border-[#414868] flex justify-between items-center">
                <div>
                   <div className="text-[10px] text-[#565f89] uppercase tracking-wider">{t.bmi}</div>
                   <div className="text-xl font-bold text-[#c0caf5] mt-1">{bmi}</div>
                </div>
                <Scale size={20} className="text-[#565f89] opacity-50" />
             </div>
             
             {/* Mini Weight Trend Chart (Sparkline) */}
             <div className="bg-[#24283b] rounded-lg border border-[#414868] overflow-hidden relative h-full min-h-[60px]">
                <div className="absolute top-2 left-3 z-10">
                   <div className="text-[10px] text-[#565f89] uppercase tracking-wider">{t.trend}</div>
                </div>
                {weightChartData.length > 1 ? (
                  <div className="h-full w-full pt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={weightChartData}>
                        <defs>
                          <linearGradient id="weightGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#bb9af7" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#bb9af7" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <Area 
                          type="monotone" 
                          dataKey="weight" 
                          stroke="#bb9af7" 
                          strokeWidth={2}
                          fill="url(#weightGradient)" 
                          isAnimationActive={false}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-full flex items-center justify-center text-[#565f89] opacity-50 pt-4">
                    <Activity size={20} />
                  </div>
                )}
             </div>
          </div>
        </div>
      </Card>

      {/* Update Stats Modal */}
      {isUpdateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#000]/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-sm bg-[#1a1b26] border-t sm:border border-[#7aa2f7] sm:rounded-2xl rounded-t-2xl p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-[#c0caf5]">{t.updateStats}</h3>
              <button onClick={() => setIsUpdateModalOpen(false)} className="text-[#565f89] hover:text-[#c0caf5]">
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs text-[#7aa2f7] uppercase font-bold mb-2">{t.obWeight}</label>
                <input 
                  type="number"
                  inputMode="decimal"
                  value={newWeight}
                  onChange={(e) => setNewWeight(e.target.value)}
                  placeholder="e.g. 81.5"
                  autoFocus
                  className="w-full bg-[#24283b] border border-[#414868] rounded-xl p-4 text-white text-xl font-mono focus:border-[#bb9af7] outline-none"
                />
              </div>

              <button 
                onClick={handleSaveStats}
                disabled={!newWeight}
                className="w-full bg-[#7aa2f7] hover:bg-[#7aa2f7]/90 text-[#1a1b26] font-bold py-4 rounded-xl shadow-[0_0_20px_rgba(122,162,247,0.3)] mt-4 disabled:opacity-50 disabled:shadow-none"
              >
                {t.updateStats}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
