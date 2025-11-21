
import React, { useState } from 'react';
import { Card } from './ui/Card';
import { Sparkles, Loader2, AlertCircle } from 'lucide-react';
import { generateWorkoutPlan } from '../services/geminiService';
import { GeneratedPlan, UserProfile } from '../types';
import { translations } from '../utils/translations';

interface AICoachProps {
  userProfile?: UserProfile;
}

export const AICoach: React.FC<AICoachProps> = ({ userProfile }) => {
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<GeneratedPlan | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Use passed profile or default fallback if somehow accessed without one
  const [profile, setProfile] = useState<UserProfile>(userProfile || {
    name: 'Athlete',
    age: 25,
    weightKg: 75,
    heightCm: 175,
    experience: 'Beginner',
    goal: 'Muscle Gain',
    language: 'en'
  });

  const t = translations[profile.language || 'en'];

  const [days, setDays] = useState(3);
  const [equipment, setEquipment] = useState('');

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const generatedPlan = await generateWorkoutPlan({
        userProfile: profile,
        daysPerWeek: days,
        equipment: equipment || "Gym",
        language: profile.language || 'en'
      });
      setPlan(generatedPlan);
    } catch (e) {
      setError(t.aiError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pb-24 space-y-6 animate-fade-in">
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-3 bg-gradient-to-tr from-[#bb9af7] to-[#7aa2f7] rounded-xl shadow-[0_0_15px_rgba(187,154,247,0.3)]">
          <Sparkles className="text-[#1a1b26]" size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-[#c0caf5]">{t.aiTitle}</h1>
          <p className="text-[#565f89] text-sm">{t.aiSubtitle} {profile.name}</p>
        </div>
      </div>

      {!plan ? (
        <div className="space-y-4">
          <Card title={t.aiConfigTitle}>
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-[#565f89] mb-1">{t.obGoal}</label>
                <select 
                  value={profile.goal}
                  onChange={e => setProfile({...profile, goal: e.target.value as any})}
                  className="w-full bg-[#1a1b26] border border-[#414868] rounded-lg p-3 text-[#c0caf5] outline-none focus:border-[#bb9af7]"
                >
                  <option value="Muscle Gain">{t.obGoalMuscle}</option>
                  <option value="Weight Loss">{t.obGoalWeight}</option>
                  <option value="Recomp">{t.obGoalRecomp}</option>
                  <option value="Strength">{t.obGoalStrength}</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div>
                  <label className="block text-xs text-[#565f89] mb-1">{t.obExp}</label>
                  <select 
                    value={profile.experience}
                    onChange={e => setProfile({...profile, experience: e.target.value as any})}
                    className="w-full bg-[#1a1b26] border border-[#414868] rounded-lg p-3 text-[#c0caf5] outline-none focus:border-[#bb9af7]"
                  >
                    <option value="Beginner">{t.obExpBeg}</option>
                    <option value="Intermediate">{t.obExpInt}</option>
                    <option value="Advanced">{t.obExpAdv}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#565f89] mb-1">{t.aiDaysWeek}</label>
                  <select 
                    value={days}
                    onChange={e => setDays(Number(e.target.value))}
                    className="w-full bg-[#1a1b26] border border-[#414868] rounded-lg p-3 text-[#c0caf5] outline-none focus:border-[#bb9af7]"
                  >
                    <option value={2}>2</option>
                    <option value={3}>3</option>
                    <option value={4}>4</option>
                    <option value={5}>5</option>
                    <option value={6}>6</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#565f89] mb-1">{t.aiEquip}</label>
                <input 
                  type="text" 
                  value={equipment}
                  onChange={e => setEquipment(e.target.value)}
                  className="w-full bg-[#1a1b26] border border-[#414868] rounded-lg p-3 text-[#c0caf5] outline-none focus:border-[#bb9af7]"
                  placeholder={t.aiEquipPlaceholder}
                />
              </div>
            </div>
          </Card>

          {error && (
             <div className="bg-[#f7768e]/10 border border-[#f7768e]/50 text-[#f7768e] p-4 rounded-lg text-sm flex items-center gap-2">
               <AlertCircle size={16} />
               {error}
             </div>
          )}

          <button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-gradient-to-r from-[#7aa2f7] to-[#bb9af7] text-[#1a1b26] font-bold py-4 rounded-xl flex items-center justify-center space-x-2 shadow-[0_0_20px_rgba(122,162,247,0.3)] disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-[1.02]"
          >
            {loading ? <Loader2 className="animate-spin" /> : <Sparkles />}
            <span>{loading ? t.aiGenerating : t.aiGenerateBtn}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-[#9ece6a]">{plan.planName}</h2>
            <button 
              onClick={() => setPlan(null)}
              className="text-xs text-[#565f89] hover:text-[#c0caf5]"
            >
              {t.aiRegenerate}
            </button>
          </div>
          <p className="text-[#c0caf5] text-sm italic border-l-2 border-[#9ece6a] pl-3">{plan.description}</p>

          {plan.schedule.map((day, idx) => (
            <Card key={idx} title={day.dayName} action={<span className="text-[10px] bg-[#bb9af7]/20 text-[#bb9af7] px-2 py-0.5 rounded">{day.focus}</span>}>
              <div className="space-y-3">
                {day.exercises.map((ex, i) => (
                  <div key={i} className="flex justify-between items-center text-sm border-b border-[#414868]/50 pb-2 last:border-0">
                    <div className="text-[#c0caf5]">
                      <div className="font-medium">{ex.name}</div>
                      <div className="text-[10px] text-[#565f89]">{ex.notes}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-[#7aa2f7]">{ex.sets} x {ex.reps}</div>
                      <div className="text-[10px] text-[#565f89]">{ex.rest}s rest</div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
