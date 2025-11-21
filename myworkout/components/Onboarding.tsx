
import React, { useState } from 'react';
import { Activity, ChevronRight, Ruler, Weight, User, Target, Zap, Globe } from 'lucide-react';
import { UserProfile, BodyStatLog, Language } from '../types';
import { translations } from '../utils/translations';

interface OnboardingProps {
  onComplete: (profile: UserProfile, initialStats: BodyStatLog) => void;
}

const LANGUAGES: { code: Language; label: string; flag: string }[] = [
  { code: 'en', label: 'English', flag: '🇺🇸' },
  { code: 'it', label: 'Italiano', flag: '🇮🇹' },
  { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'pt', label: 'Português', flag: '🇧🇷' },
  { code: 'cn', label: '中文', flag: '🇨🇳' },
];

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0); // Start at 0 for Language
  const [language, setLanguage] = useState<Language>('en');
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [experience, setExperience] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [goal, setGoal] = useState<'Weight Loss' | 'Muscle Gain' | 'Recomp' | 'Maintenance'>('Muscle Gain');

  const t = translations[language];

  const handleFinish = () => {
    if (!name || !age || !height || !weight) return;

    const profile: UserProfile = {
      name,
      age: Number(age),
      heightCm: Number(height),
      weightKg: Number(weight),
      experience,
      goal,
      // @ts-ignore
      gender,
      language
    };

    const initialStat: BodyStatLog = {
      date: new Date().toISOString(),
      weight: Number(weight),
      bodyFat: undefined
    };

    onComplete(profile, initialStat);
  };

  return (
    <div className="min-h-screen bg-[#1a1b26] text-[#c0caf5] flex flex-col items-center justify-center p-6 animate-fade-in">
      <div className="w-full max-w-md space-y-8">
        
        {/* Progress Bar */}
        <div className="w-full bg-[#24283b] h-1 rounded-full overflow-hidden">
          <div 
            className="bg-[#7aa2f7] h-full transition-all duration-500 ease-out" 
            style={{ width: `${((step + 1) / 4) * 100}%` }}
          />
        </div>

        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-gradient-to-tr from-[#7aa2f7] to-[#bb9af7] rounded-2xl mx-auto flex items-center justify-center shadow-[0_0_30px_rgba(122,162,247,0.3)] mb-6">
            <Activity size={32} className="text-[#1a1b26]" />
          </div>
          <h1 className="text-3xl font-bold text-white">MyWorkout</h1>
          <p className="text-[#565f89]">Your personalized intelligent coach.</p>
        </div>

        {/* Step 0: Language Selection */}
        {step === 0 && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="text-xl font-bold text-white mb-4 text-center">{translations['en'].selectLanguage} / Seleziona Lingua</h2>
            <div className="grid grid-cols-2 gap-3">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => setLanguage(lang.code)}
                  className={`p-4 rounded-xl border transition-all flex flex-col items-center gap-2 ${
                    language === lang.code
                      ? 'bg-[#7aa2f7]/20 border-[#7aa2f7] text-white shadow-[0_0_15px_rgba(122,162,247,0.2)]'
                      : 'bg-[#24283b] border-[#414868] text-[#565f89] hover:bg-[#24283b]/80'
                  }`}
                >
                  <span className="text-2xl">{lang.flag}</span>
                  <span className="font-medium text-sm">{lang.label}</span>
                </button>
              ))}
            </div>
            <button
              onClick={() => setStep(1)}
              className="w-full bg-[#7aa2f7] text-[#1a1b26] font-bold py-4 rounded-xl mt-6 flex items-center justify-center gap-2"
            >
              {translations[language].continue} <ChevronRight size={20} />
            </button>
          </div>
        )}

        {/* Step 1: Personal Info */}
        {step === 1 && (
          <div className="space-y-4 animate-fade-in">
             <button onClick={() => setStep(0)} className="text-xs text-[#565f89] mb-2 flex items-center gap-1">
               <Globe size={10} /> {t.changeLanguage}
             </button>
            <div className="space-y-2">
              <label className="text-xs uppercase font-bold text-[#7aa2f7] flex items-center gap-2">
                <User size={14} /> {t.obNameQuestion}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.obNamePlaceholder}
                className="w-full bg-[#24283b] border border-[#414868] rounded-xl p-4 text-lg focus:border-[#bb9af7] outline-none transition-all"
                autoFocus
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs uppercase font-bold text-[#565f89]">{t.obAge}</label>
              <input
                type="number"
                inputMode="numeric"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="25"
                className="w-full bg-[#24283b] border border-[#414868] rounded-xl p-4 text-lg focus:border-[#bb9af7] outline-none transition-all"
              />
            </div>
             <div className="space-y-2">
              <label className="text-xs uppercase font-bold text-[#565f89]">{t.obGender}</label>
              <div className="flex gap-2">
                {[
                  { val: 'Male', label: t.obMale }, 
                  { val: 'Female', label: t.obFemale }, 
                  { val: 'Other', label: t.obOther }
                ].map((g) => (
                  <button
                    key={g.val}
                    onClick={() => setGender(g.val as any)}
                    className={`flex-1 py-3 rounded-xl border text-sm font-medium transition-all ${
                      gender === g.val 
                        ? 'bg-[#7aa2f7]/20 border-[#7aa2f7] text-[#7aa2f7]' 
                        : 'bg-[#24283b] border-[#414868] text-[#565f89]'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
            <button
              onClick={() => setStep(2)}
              disabled={!name || !age}
              className="w-full bg-[#7aa2f7] text-[#1a1b26] font-bold py-4 rounded-xl mt-4 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {t.obNext} <ChevronRight size={20} />
            </button>
          </div>
        )}

        {/* Step 2: Body Stats */}
        {step === 2 && (
          <div className="space-y-4 animate-fade-in">
             <h2 className="text-xl font-bold text-white mb-4">{t.obBodyMetrics}</h2>
            <div className="space-y-2">
              <label className="text-xs uppercase font-bold text-[#7aa2f7] flex items-center gap-2">
                <Ruler size={14} /> {t.obHeight}
              </label>
              <input
                type="number"
                inputMode="numeric"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                placeholder="180"
                className="w-full bg-[#24283b] border border-[#414868] rounded-xl p-4 text-lg focus:border-[#bb9af7] outline-none transition-all"
                autoFocus
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs uppercase font-bold text-[#7aa2f7] flex items-center gap-2">
                <Weight size={14} /> {t.obWeight}
              </label>
              <input
                type="number"
                inputMode="decimal"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="80.5"
                className="w-full bg-[#24283b] border border-[#414868] rounded-xl p-4 text-lg focus:border-[#bb9af7] outline-none transition-all"
              />
            </div>
            <div className="flex gap-4 mt-6">
               <button
                onClick={() => setStep(1)}
                className="flex-1 bg-[#24283b] text-[#565f89] font-bold py-4 rounded-xl"
              >
                {t.obBack}
              </button>
              <button
                onClick={() => setStep(3)}
                disabled={!height || !weight}
                className="flex-[2] bg-[#7aa2f7] text-[#1a1b26] font-bold py-4 rounded-xl flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {t.obNext} <ChevronRight size={20} />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Goals */}
        {step === 3 && (
          <div className="space-y-4 animate-fade-in">
             <h2 className="text-xl font-bold text-white mb-4">{t.obGoalsExp}</h2>
            <div className="space-y-2">
              <label className="text-xs uppercase font-bold text-[#7aa2f7] flex items-center gap-2">
                <Target size={14} /> {t.obGoal}
              </label>
              <select
                value={goal}
                onChange={(e) => setGoal(e.target.value as any)}
                className="w-full bg-[#24283b] border border-[#414868] rounded-xl p-4 text-lg text-white focus:border-[#bb9af7] outline-none appearance-none"
              >
                <option value="Muscle Gain">{t.obGoalMuscle}</option>
                <option value="Weight Loss">{t.obGoalWeight}</option>
                <option value="Recomp">{t.obGoalRecomp}</option>
                <option value="Maintenance">{t.obGoalMaint}</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs uppercase font-bold text-[#7aa2f7] flex items-center gap-2">
                <Zap size={14} /> {t.obExp}
              </label>
              <div className="grid grid-cols-1 gap-3">
                {[
                  {val: 'Beginner', label: t.obExpBeg}, 
                  {val: 'Intermediate', label: t.obExpInt}, 
                  {val: 'Advanced', label: t.obExpAdv}
                ].map((exp) => (
                   <button
                    key={exp.val}
                    onClick={() => setExperience(exp.val as any)}
                    className={`w-full text-left px-4 py-3 rounded-xl border transition-all flex items-center justify-between ${
                      experience === exp.val 
                        ? 'bg-[#bb9af7]/10 border-[#bb9af7] text-[#bb9af7]' 
                        : 'bg-[#24283b] border-[#414868] text-[#565f89]'
                    }`}
                  >
                    <span className="font-medium">{exp.label}</span>
                    {experience === exp.val && <div className="w-2 h-2 rounded-full bg-[#bb9af7]" />}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-4 mt-6">
               <button
                onClick={() => setStep(2)}
                className="flex-1 bg-[#24283b] text-[#565f89] font-bold py-4 rounded-xl"
              >
                {t.obBack}
              </button>
              <button
                onClick={handleFinish}
                className="flex-[2] bg-[#9ece6a] text-[#1a1b26] font-bold py-4 rounded-xl shadow-[0_0_20px_rgba(158,206,106,0.3)] flex items-center justify-center gap-2"
              >
                {t.obStart} <Zap size={20} fill="currentColor"/>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
