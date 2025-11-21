
import React, { useState } from 'react';
import { Card } from './ui/Card';
import { Plus, Trash2, Calendar, Dumbbell, Save, X, Clock, AlertCircle } from 'lucide-react';
import { WorkoutPlan, DayOfWeek, ExerciseTemplate, Language } from '../types';
import { translations } from '../utils/translations';

interface WorkoutManagerProps {
  plans: WorkoutPlan[];
  onSavePlan: (plan: WorkoutPlan) => void;
  onDeletePlan: (id: string) => void;
  language?: Language;
}

const DAYS: DayOfWeek[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const WorkoutManager: React.FC<WorkoutManagerProps> = ({ plans, onSavePlan, onDeletePlan, language = 'en' }) => {
  const t = translations[language];
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Form State
  const [planName, setPlanName] = useState('');
  const [selectedDays, setSelectedDays] = useState<DayOfWeek[]>([]);
  const [exercises, setExercises] = useState<ExerciseTemplate[]>([]);

  // Temp Exercise State
  const [newExName, setNewExName] = useState('');
  const [newExSets, setNewExSets] = useState(3);
  const [newExReps, setNewExReps] = useState('8-12');
  const [newExRest, setNewExRest] = useState(60);

  const handleAddExercise = () => {
    if (!newExName) return;
    const newEx: ExerciseTemplate = {
      id: Date.now().toString(),
      name: newExName,
      sets: newExSets,
      reps: newExReps,
      restSeconds: newExRest
    };
    setExercises([...exercises, newEx]);
    setNewExName('');
    setNewExSets(3);
    setError(null);
  };

  const handleSave = () => {
    setError(null);

    if (!planName.trim()) {
      setError(t.wmErrorName);
      return;
    }

    if (exercises.length === 0) {
      if (newExName.trim()) {
        setError("You have an exercise typed out but not added. Click 'Add' first.");
      } else {
        setError(t.wmErrorEx);
      }
      return;
    }

    const newPlan: WorkoutPlan = {
      id: Date.now().toString(),
      name: planName,
      schedule: selectedDays,
      exercises: exercises
    };
    onSavePlan(newPlan);
    resetForm();
  };

  const resetForm = () => {
    setIsCreating(false);
    setError(null);
    setPlanName('');
    setSelectedDays([]);
    setExercises([]);
    setNewExName('');
  };

  const toggleDay = (day: DayOfWeek) => {
    if (selectedDays.includes(day)) {
      setSelectedDays(selectedDays.filter(d => d !== day));
    } else {
      setSelectedDays([...selectedDays, day]);
    }
  };

  if (isCreating) {
    return (
      <div className="pb-24 animate-fade-in space-y-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-[#c0caf5]">{t.wmCreateTitle}</h2>
          <button onClick={resetForm} className="text-[#565f89] hover:text-[#f7768e]">
            <X size={24} />
          </button>
        </div>

        <div className="space-y-4">
          {/* Plan Name */}
          <div>
            <label className="text-xs text-[#565f89] uppercase mb-1 block">{t.wmNameLabel}</label>
            <input
              type="text"
              value={planName}
              onChange={(e) => setPlanName(e.target.value)}
              placeholder={t.wmNamePlaceholder}
              className="w-full bg-[#1a1b26] border border-[#414868] rounded-xl p-4 text-[#c0caf5] focus:border-[#7aa2f7] outline-none text-lg"
            />
          </div>

          {/* Schedule */}
          <div>
             <label className="text-xs text-[#565f89] uppercase mb-2 block">{t.wmScheduleLabel}</label>
             <div className="flex justify-between gap-1">
               {DAYS.map(day => {
                 const isSelected = selectedDays.includes(day);
                 return (
                   <button
                    key={day}
                    onClick={() => toggleDay(day)}
                    className={`flex-1 aspect-square rounded-lg text-xs font-bold flex items-center justify-center transition-all ${
                      isSelected 
                        ? 'bg-[#7aa2f7] text-[#1a1b26] shadow-[0_0_10px_rgba(122,162,247,0.4)]' 
                        : 'bg-[#24283b] text-[#565f89] border border-[#414868]'
                    }`}
                   >
                     {day.charAt(0)}
                   </button>
                 );
               })}
             </div>
          </div>

          {/* Add Exercise Form */}
          <Card className="border-dashed border-[#414868] bg-[#1a1b26]/50">
            <h3 className="text-[#7aa2f7] font-bold text-sm mb-3">{t.wmAddExercise}</h3>
            <div className="space-y-3">
              <input
                placeholder={t.wmExNamePlaceholder}
                value={newExName}
                onChange={(e) => setNewExName(e.target.value)}
                className="w-full bg-[#24283b] border border-[#414868] rounded p-2 text-[#c0caf5] text-sm outline-none focus:border-[#bb9af7]"
              />
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] text-[#565f89]">{t.wmSets}</label>
                  <input 
                    type="number" 
                    inputMode="numeric"
                    value={newExSets} 
                    onChange={e => setNewExSets(Number(e.target.value))} 
                    className="w-full bg-[#24283b] border border-[#414868] rounded p-2 text-[#c0caf5] text-sm outline-none" 
                  />
                </div>
                <div>
                  <label className="text-[10px] text-[#565f89]">{t.wmReps}</label>
                  <input 
                    type="text" 
                    value={newExReps} 
                    onChange={e => setNewExReps(e.target.value)} 
                    className="w-full bg-[#24283b] border border-[#414868] rounded p-2 text-[#c0caf5] text-sm outline-none" 
                  />
                </div>
                <div>
                   <label className="text-[10px] text-[#565f89]">{t.wmRest}</label>
                   <input 
                    type="number" 
                    inputMode="numeric"
                    value={newExRest} 
                    onChange={e => setNewExRest(Number(e.target.value))} 
                    className="w-full bg-[#24283b] border border-[#414868] rounded p-2 text-[#c0caf5] text-sm outline-none" 
                   />
                </div>
              </div>
              <button 
                onClick={handleAddExercise}
                disabled={!newExName}
                className="w-full py-2 bg-[#bb9af7]/10 text-[#bb9af7] rounded border border-[#bb9af7]/20 hover:bg-[#bb9af7]/20 transition-colors flex items-center justify-center gap-2 text-sm disabled:opacity-50"
              >
                <Plus size={16} /> {t.wmAddBtn}
              </button>
            </div>
          </Card>

          {/* Exercise List */}
          <div className="space-y-2">
            {exercises.map((ex, idx) => (
              <div key={ex.id} className="flex items-center justify-between bg-[#24283b] p-3 rounded-lg border border-[#414868]">
                <div>
                  <div className="font-medium text-[#c0caf5] text-sm">{ex.name}</div>
                  <div className="text-xs text-[#565f89]">{ex.sets} sets × {ex.reps} • {ex.restSeconds}s rest</div>
                </div>
                <button onClick={() => setExercises(exercises.filter(e => e.id !== ex.id))} className="text-[#565f89] hover:text-[#f7768e]">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          {error && (
            <div className="p-3 bg-[#f7768e]/10 border border-[#f7768e]/50 rounded-lg flex items-center gap-2 text-[#f7768e] text-sm animate-fade-in">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button 
            onClick={handleSave}
            className="w-full bg-[#9ece6a] hover:bg-[#9ece6a]/90 text-[#1a1b26] font-bold py-4 rounded-xl flex items-center justify-center space-x-2 shadow-[0_0_20px_rgba(158,206,106,0.3)] transition-all mt-4"
          >
            <Save size={20} />
            <span>{t.wmSaveBtn}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-24 animate-fade-in space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#c0caf5]">{t.wmTitle}</h1>
          <p className="text-[#565f89] text-sm">{t.wmSubtitle}</p>
        </div>
        <button 
          onClick={() => setIsCreating(true)}
          className="bg-[#7aa2f7] text-[#1a1b26] p-3 rounded-xl shadow-[0_0_15px_rgba(122,162,247,0.3)] hover:scale-105 transition-transform"
        >
          <Plus size={24} />
        </button>
      </div>

      {plans.length === 0 ? (
        <div className="text-center py-12 bg-[#24283b]/50 rounded-xl border border-dashed border-[#414868]">
          <Dumbbell className="mx-auto text-[#565f89] mb-3" size={48} />
          <p className="text-[#c0caf5] font-medium">{t.wmNoPlans}</p>
          <p className="text-[#565f89] text-sm mt-1">{t.wmNoPlansSub}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {plans.map(plan => (
            <Card key={plan.id} className="group">
               <div className="flex justify-between items-start mb-3">
                 <div>
                   <h3 className="text-lg font-bold text-[#c0caf5] group-hover:text-[#7aa2f7] transition-colors">{plan.name}</h3>
                   <div className="flex flex-wrap gap-1 mt-2">
                      {DAYS.map(day => (
                        <span key={day} className={`text-[10px] px-1.5 py-0.5 rounded ${plan.schedule.includes(day) ? 'bg-[#7aa2f7]/20 text-[#7aa2f7]' : 'bg-[#1a1b26] text-[#565f89]'}`}>
                          {day}
                        </span>
                      ))}
                   </div>
                 </div>
                 <button onClick={() => onDeletePlan(plan.id)} className="text-[#565f89] hover:text-[#f7768e] p-2">
                   <Trash2 size={18} />
                 </button>
               </div>
               
               <div className="border-t border-[#414868] pt-3 mt-2">
                 <div className="text-xs text-[#565f89] flex items-center gap-4">
                    <span className="flex items-center gap-1"><Dumbbell size={12}/> {plan.exercises.length} Ex.</span>
                    <span className="flex items-center gap-1"><Clock size={12}/> ~{plan.exercises.length * 5 + 10} mins</span>
                 </div>
               </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
