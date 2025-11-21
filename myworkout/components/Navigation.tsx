
import React from 'react';
import { LayoutDashboard, Dumbbell, TrendingUp, BrainCircuit } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../utils/translations';

interface NavigationProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  language: Language;
}

export const Navigation: React.FC<NavigationProps> = ({ currentTab, onTabChange, language = 'en' }) => {
  const t = translations[language];
  
  const tabs = [
    { id: 'dashboard', icon: LayoutDashboard, label: t.navHome },
    { id: 'workout', icon: Dumbbell, label: t.navWorkout },
    { id: 'ai-coach', icon: BrainCircuit, label: t.navCoach },
    { id: 'progress', icon: TrendingUp, label: t.navStats },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-[#1a1b26]/95 backdrop-blur-md border-t border-[#414868] pb-safe pt-2 px-4 z-50">
      <div className="flex justify-around items-center h-16 max-w-md mx-auto">
        {tabs.map((tab) => {
          const isActive = currentTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center justify-center w-16 transition-all duration-300 ${
                isActive ? 'text-[#bb9af7] -translate-y-1' : 'text-[#565f89]'
              }`}
            >
              <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              <span className={`text-[10px] mt-1 font-medium ${isActive ? 'opacity-100' : 'opacity-0'}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
