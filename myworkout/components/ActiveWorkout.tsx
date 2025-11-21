
import React, { useState, useEffect } from 'react';
import { Card } from './ui/Card';
import { CheckCircle2, Plus, Timer, MoreHorizontal, ChevronLeft, Save, X, Play, Pause, SkipForward } from 'lucide-react';
import { WorkoutSession, ExerciseSet } from '../types';

interface ActiveWorkoutProps {
  workout: WorkoutSession | null;
  onFinish: (session: WorkoutSession) => void;
}

export const ActiveWorkout: React.FC<ActiveWorkoutProps> = ({ workout, onFinish }) => {
  // Initialize with the passed workout prop, or a safe fallback if null (though it shouldn't be)
  const [session, setSession] = useState<WorkoutSession>(workout || {
    id: 'temp', title: 'Loading...', date: '', exercises: [], status: 'in-progress'
  });
  
  const [elapsed, setElapsed] = useState(0);
  
  // Rest Timer State
  const [restTimeLeft, setRestTimeLeft] = useState(0);
  const [isResting, setIsResting] = useState(false);
  const [timerActive, setTimerActive] = useState(false);

  // Global Workout Timer
  useEffect(() => {
    const interval = setInterval(() => setElapsed(e => e + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  // Rest Timer Logic
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isResting && timerActive && restTimeLeft > 0) {
      interval = setInterval(() => {
        setRestTimeLeft((prev) => {
          if (prev <= 1) {
            setIsResting(false);
            setTimerActive(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isResting, timerActive, restTimeLeft]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' + s : s}`;
  };

  const toggleSet = (exerciseIndex: number, setIndex: number) => {
    const newSession = { ...session };
    const set = newSession.exercises[exerciseIndex].sets[setIndex];
    const wasCompleted = set.completed;
    
    set.completed = !set.completed;
    setSession(newSession);

    // Trigger Rest Timer if completing a set
    if (!wasCompleted) {
      const restTime = session.exercises[exerciseIndex].restSeconds || 60;
      startRestTimer(restTime);
    }
  };

  const startRestTimer = (seconds: number) => {
    setRestTimeLeft(seconds);
    setIsResting(true);
    setTimerActive(true);
  };

  const adjustRestTime = (amount: number) => {
    setRestTimeLeft(prev => Math.max(0, prev + amount));
  };

  const updateSet = (exerciseIndex: number, setIndex: number, field: keyof ExerciseSet, value: number) => {
    const newSession = { ...session };
    const set = newSession.exercises[exerciseIndex].sets[setIndex];
    // @ts-ignore 
    set[field] = value;
    setSession(newSession);
  };

  const addSet = (exerciseIndex: number) => {
    const newSession = { ...session };
    const exercise = newSession.exercises[exerciseIndex];
    const previousSet = exercise.sets[exercise.sets.length - 1];
    
    const newSet: ExerciseSet = {
      id: `set-${Date.now()}`,
      reps: previousSet ? previousSet.reps : 0,
      weight: previousSet ? previousSet.weight : 0,
      completed: false
    };
    
    exercise.sets.push(newSet);
    setSession(newSession);
  };

  return (
    <div className="pb-24 h-full flex flex-col relative">
      {/* Header */}
      <div className="sticky top-0 bg-[#1a1b26]/95 backdrop-blur z-40 pt-4 pb-2 border-b border-[#414868] mb-4">
        <div className="flex justify-between items-center mb-2">
          <button onClick={() => onFinish(session)} className="text-[#565f89] hover:text-[#c0caf5]">
            <ChevronLeft />
          </button>
          <h2 className="font-bold text-[#c0caf5] truncate max-w-[200px]">{session.title}</h2>
          <button className="text-[#565f89]">
            <MoreHorizontal />
          </button>
        </div>
        <div className="flex justify-center">
          <div className="bg-[#24283b] px-3 py-1 rounded-full border border-[#414868] flex items-center space-x-2">
            <Timer size={14} className="text-[#bb9af7]" />
            <span className="text-sm font-mono text-[#bb9af7]">{formatTime(elapsed)}</span>
          </div>
        </div>
      </div>

      <div className="space-y-6 flex-1 overflow-y-auto pb-32">
        {session.exercises.map((exercise, exIndex) => (
          <Card key={exercise.id} className="relative overflow-hidden">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-bold text-[#7aa2f7]">{exercise.name}</h3>
                <p className="text-xs text-[#565f89] uppercase tracking-wider">{exercise.targetMuscle}</p>
              </div>
              <div className="text-xs text-[#565f89] bg-[#1a1b26] px-2 py-1 rounded border border-[#414868]">
                Rest: {exercise.restSeconds}s
              </div>
            </div>

            {/* Table Header */}
            <div className="grid grid-cols-10 gap-2 text-xs text-[#565f89] font-medium mb-2 text-center">
              <div className="col-span-1">SET</div>
              <div className="col-span-3">KG</div>
              <div className="col-span-3">REPS</div>
              <div className="col-span-3">DONE</div>
            </div>

            {/* Sets */}
            <div className="space-y-2">
              {exercise.sets.map((set, setIndex) => (
                <div 
                  key={set.id} 
                  className={`grid grid-cols-10 gap-2 items-center transition-colors rounded-lg p-1 ${
                    set.completed ? 'bg-[#9ece6a]/10' : 'bg-[#1a1b26]/30'
                  }`}
                >
                  <div className="col-span-1 text-center text-[#565f89] font-mono text-sm">
                    {setIndex + 1}
                  </div>
                  <div className="col-span-3">
                    <input 
                      type="number"
                      inputMode="decimal"
                      value={set.weight === 0 ? '' : set.weight}
                      placeholder="kg"
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => updateSet(exIndex, setIndex, 'weight', e.target.value === '' ? 0 : Number(e.target.value))}
                      className="w-full bg-[#1a1b26] border border-[#414868] rounded text-center text-[#c0caf5] py-1.5 focus:border-[#7aa2f7] outline-none transition-colors placeholder-[#414868]"
                    />
                  </div>
                  <div className="col-span-3">
                    <input 
                      type="number"
                      inputMode="numeric"
                      value={set.reps}
                      onChange={(e) => updateSet(exIndex, setIndex, 'reps', Number(e.target.value))}
                      className="w-full bg-[#1a1b26] border border-[#414868] rounded text-center text-[#c0caf5] py-1.5 focus:border-[#7aa2f7] outline-none transition-colors"
                    />
                  </div>
                  <div className="col-span-3 flex justify-center">
                    <button
                      onClick={() => toggleSet(exIndex, setIndex)}
                      className={`w-full h-9 rounded flex items-center justify-center transition-all duration-200 ${
                        set.completed 
                          ? 'bg-[#9ece6a] text-[#1a1b26] shadow-[0_0_10px_rgba(158,206,106,0.4)]' 
                          : 'bg-[#292e42] text-[#414868] hover:bg-[#414868]'
                      }`}
                    >
                      <CheckCircle2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button 
              onClick={() => addSet(exIndex)}
              className="w-full mt-4 py-2 flex items-center justify-center space-x-2 text-sm text-[#7aa2f7] bg-[#7aa2f7]/5 rounded hover:bg-[#7aa2f7]/10 transition-colors"
            >
              <Plus size={14} />
              <span>Add Set</span>
            </button>
          </Card>
        ))}

        <div className="pt-4">
          <button 
            onClick={() => onFinish(session)}
            className="w-full bg-[#bb9af7] hover:bg-[#bb9af7]/90 text-[#1a1b26] font-bold py-4 rounded-xl flex items-center justify-center space-x-2 shadow-[0_0_20px_rgba(187,154,247,0.3)] transition-all"
          >
            <Save size={20} />
            <span>Finish Workout</span>
          </button>
        </div>
      </div>

      {/* Rest Timer Overlay */}
      {isResting && (
        <div className="fixed bottom-0 left-0 right-0 bg-[#1a1b26] border-t border-[#7aa2f7] rounded-t-2xl shadow-2xl z-50 p-4 animate-fade-in">
          <div className="max-w-md mx-auto">
            <div className="flex justify-between items-center mb-4">
              <span className="text-[#7aa2f7] font-bold text-sm uppercase tracking-wider">Resting</span>
              <button onClick={() => setIsResting(false)} className="text-[#565f89]">
                <X size={20} />
              </button>
            </div>
            
            <div className="flex items-center justify-between gap-4">
              <button onClick={() => adjustRestTime(-10)} className="p-3 bg-[#24283b] rounded-full text-[#c0caf5] hover:bg-[#414868]">
                -10s
              </button>
              
              <div className="flex flex-col items-center">
                <span className="text-5xl font-mono font-bold text-[#c0caf5] tabular-nums">
                  {formatTime(restTimeLeft)}
                </span>
              </div>

              <button onClick={() => adjustRestTime(10)} className="p-3 bg-[#24283b] rounded-full text-[#c0caf5] hover:bg-[#414868]">
                +10s
              </button>
            </div>

            <div className="flex gap-3 mt-6">
              <button 
                onClick={() => setTimerActive(!timerActive)}
                className="flex-1 bg-[#24283b] text-[#c0caf5] py-3 rounded-lg font-bold flex items-center justify-center gap-2"
              >
                {timerActive ? <Pause size={18} /> : <Play size={18} />}
                {timerActive ? 'Pause' : 'Resume'}
              </button>
              <button 
                onClick={() => setIsResting(false)}
                className="flex-1 bg-[#7aa2f7] text-[#1a1b26] py-3 rounded-lg font-bold flex items-center justify-center gap-2"
              >
                <SkipForward size={18} />
                Skip
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
