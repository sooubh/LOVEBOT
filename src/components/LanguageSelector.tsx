import React from 'react';
import { Globe } from 'lucide-react';
import { Language } from '../types';

interface LanguageSelectorProps {
  currentLanguage: Language;
  onLanguageChange: (language: Language) => void;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  currentLanguage,
  onLanguageChange
}) => {
  const languages: { key: Language; label: string; flag: string }[] = [
    { key: 'english', label: 'English', flag: '🇺🇸' },
    { key: 'hindi', label: 'Hindi', flag: '🇮🇳' },
    { key: 'hinglish', label: 'Hinglish', flag: '🌏' },
  ];

  return (
    <div className="flex items-center space-x-2">
      <Globe className="w-4 h-4 text-white/70" />
      <select
        value={currentLanguage}
        onChange={(e) => onLanguageChange(e.target.value as Language)}
        className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-3 py-2 
                 text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 
                 focus:border-transparent transition-all duration-200"
      >
        {languages.map((lang) => (
          <option key={lang.key} value={lang.key} className="bg-purple-900 text-white">
            {lang.flag} {lang.label}
          </option>
        ))}
      </select>
    </div>
  );
};