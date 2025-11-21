
import React, { useState, useMemo } from 'react';
import { AreaChart, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Area } from 'recharts';
import { Card } from './ui/Card';
import { ChevronDown, TrendingUp, TrendingDown, Activity } from 'lucide-react';
import { WorkoutSession, WorkoutPlan, Language } from '../types';
import { translations } from '../utils/translations';

interface ProgressViewProps {
  history?: WorkoutSession[];
  plans?: WorkoutPlan[];
  language?: Language;
}

export const ProgressView: React.FC<ProgressViewProps> = ({ history = [], plans = [], language = 'en' }) => {
  const t = translations[language];
  
  // Extract unique exercise names from BOTH history AND plans
  const exerciseNames = useMemo(() => {
    const names = new Set<string>();
    
    // Add exercises from history
    history.forEach(session => {
      session.exercises.forEach(ex => names.add(ex.name));
    });

    // Add exercises from ALL plans (regardless of day)
    plans.forEach(plan => {
      plan.exercises.forEach(ex => names.add(ex.name));
    });

    return Array.from(names).sort();
  }, [history, plans]);

  const [selectedExercise, setSelectedExercise] = useState<string>('');

  // Initialize selection
  React.useEffect(() => {
    if (!selectedExercise && exerciseNames.length > 0) {
      setSelectedExercise(exerciseNames[0]);
    }
  }, [exerciseNames, selectedExercise]);

  // Process Data for Chart
  const chartData = useMemo(() => {
    if (!selectedExercise) return [];

    return history
      .filter(session => session.exercises.some(ex => ex.name === selectedExercise))
      .map(session => {
        const exercise = session.exercises.find(ex => ex.name === selectedExercise);
        // Calculate "Max Weight" lifted in that session
        const maxWeight = exercise 
          ? Math.max(...exercise.sets.filter(s => s.completed).map(s => s.weight), 0) 
          : 0;

        return {
          date: new Date(session.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          value: maxWeight,
          fullDate: session.date
        };
      })
      .filter(d => d.value > 0); // Only show sessions where weight was actually lifted
  }, [history, selectedExercise]);

  
  // Calculate Stats
  const startValue = chartData.length > 0 ? chartData[0].value : 0;
  const currentValue = chartData.length > 0 ? chartData[chartData.length - 1].value : 0;
  const difference = currentValue - startValue;
  const percentChange = startValue > 0 ? ((difference / startValue) * 100).toFixed(1) : '0';
  const isPositive = difference >= 0;

  if (exerciseNames.length === 0) {
    return (
       <div className="pb-24 space-y-6 animate-fade-in flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
         <div className="bg-[#24283b] p-6 rounded-full mb-4">
           <Activity size={48} className="text-[#565f89]" />
         </div>
         <h2 className="text-xl font-bold text-[#c0caf5]">{t.statsNoData}</h2>
         <p className="text-[#565f89]">{t.wmNoPlansSub}</p>
       </div>
    );
  }

  return (
    <div className="space-y-6 pb-24 animate-fade-in">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-[#c0caf5]">{t.statsTitle}</h1>
          <p className="text-[#565f89] text-sm">{t.statsSubtitle}</p>
        </div>
      </header>
      
      <Card className="overflow-visible">
        {/* Custom Select Header */}
        <div className="flex justify-between items-center mb-6">
           <div className="relative w-full">
             <label className="text-[10px] uppercase text-[#565f89] font-bold tracking-wider mb-1 block">{t.statsSelectEx}</label>
             <div className="relative">
               <select 
                  value={selectedExercise}
                  onChange={(e) => setSelectedExercise(e.target.value)}
                  className="w-full bg-[#1a1b26] border border-[#414868] text-[#c0caf5] font-bold py-3 pl-4 pr-10 rounded-xl appearance-none focus:border-[#7aa2f7] focus:ring-1 focus:ring-[#7aa2f7] outline-none transition-all"
               >
                 {exerciseNames.map((name) => (
                   <option key={name} value={name}>{name}</option>
                 ))}
               </select>
               <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none text-[#7aa2f7]">
                 <ChevronDown size={18} />
               </div>
             </div>
           </div>
        </div>

        {/* Main Chart */}
        <div className="h-64 w-full mb-6">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7aa2f7" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#7aa2f7" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#292e42" vertical={false} strokeDasharray="4 4" />
                <XAxis 
                  dataKey="date" 
                  stroke="#565f89" 
                  fontSize={10} 
                  tickLine={false}
                  axisLine={false}
                  tickMargin={10}
                />
                <YAxis 
                  stroke="#565f89" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                  domain={['dataMin - 5', 'dataMax + 5']}
                  tickFormatter={(val) => `${val}`}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1a1b26', borderColor: '#414868', borderRadius: '8px', padding: '8px 12px' }}
                  itemStyle={{ color: '#7aa2f7', fontWeight: 'bold' }}
                  labelStyle={{ color: '#565f89', fontSize: '10px', marginBottom: '4px' }}
                  formatter={(value: number) => [`${value} kg`, 'Max Weight']}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#7aa2f7" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorValue)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-[#565f89] text-sm bg-[#1a1b26]/30 rounded-lg border border-dashed border-[#414868] p-4 text-center">
               <div className="bg-[#24283b] p-3 rounded-full mb-2 opacity-50">
                 <Activity size={24} className="text-[#565f89]" />
               </div>
               <p className="mb-1 font-medium text-[#c0caf5]">{t.statsNoData}</p>
               <p className="text-xs text-[#565f89]/70 max-w-[200px]">{t.statsNoDataSub}</p>
            </div>
          )}
        </div>

        {/* Dynamic Stats Grid */}
        {chartData.length > 0 && (
          <div className="grid grid-cols-3 gap-3 animate-fade-in">
            <div className="flex flex-col items-center p-3 bg-[#1a1b26] rounded-lg border border-[#1a1b26]">
              <span className="text-[10px] text-[#565f89] uppercase font-bold">{t.start}</span>
              <span className="text-lg font-mono text-[#c0caf5] mt-1">{startValue} <span className="text-xs text-[#565f89]">kg</span></span>
            </div>
            
            <div className="flex flex-col items-center p-3 bg-[#24283b] rounded-lg border border-[#7aa2f7]/30 shadow-[0_0_10px_rgba(122,162,247,0.1)]">
              <span className="text-[10px] text-[#7aa2f7] uppercase font-bold">{t.current}</span>
              <span className="text-xl font-mono text-white font-bold mt-1">{currentValue} <span className="text-xs text-[#565f89]">kg</span></span>
            </div>

            <div className="flex flex-col items-center p-3 bg-[#1a1b26] rounded-lg border border-[#1a1b26]">
              <span className="text-[10px] text-[#565f89] uppercase font-bold">{t.statsChange}</span>
              <div className={`flex items-center gap-1 mt-1 font-mono text-sm font-bold ${isPositive ? 'text-[#9ece6a]' : 'text-[#f7768e]'}`}>
                {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                <span>{Math.abs(Number(percentChange))}%</span>
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};
