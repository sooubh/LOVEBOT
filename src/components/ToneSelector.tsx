import React from 'react';
import { Heart, MessageCircle, Smile } from 'lucide-react';
import { Tone } from '../types';

interface ToneSelectorProps {
  currentTone: Tone;
  onToneChange: (tone: Tone) => void;
}

export const ToneSelector: React.FC<ToneSelectorProps> = ({
  currentTone,
  onToneChange
}) => {
  const tones: { key: Tone; label: string; icon: React.ReactNode; color: string }[] = [
    { 
      key: 'gentle', 
      label: 'Gentle', 
      icon: <MessageCircle className="w-4 h-4" />, 
      color: 'bg-blue-500 hover:bg-blue-600' 
    },
    { 
      key: 'romantic', 
      label: 'Romantic', 
      icon: <Heart className="w-4 h-4" />, 
      color: 'bg-pink-500 hover:bg-pink-600' 
    },
    { 
      key: 'funny', 
      label: 'Funny', 
      icon: <Smile className="w-4 h-4" />, 
      color: 'bg-yellow-500 hover:bg-yellow-600' 
    },
  ];

  return (
    <div className="flex items-center space-x-2">
      <span className="text-white/70 text-sm font-medium">Tone:</span>
      <div className="flex space-x-1">
        {tones.map((tone) => (
          <button
            key={tone.key}
            onClick={() => onToneChange(tone.key)}
            className={`
              flex items-center space-x-2 px-3 py-2 rounded-xl text-sm font-medium
              transition-all duration-200 transform hover:scale-105
              ${currentTone === tone.key
                ? `${tone.color} text-white shadow-lg`
                : 'bg-white/10 text-white/70 hover:bg-white/20'
              }
            `}
            title={`Switch to ${tone.label} tone`}
          >
            {tone.icon}
            <span className="hidden sm:inline">{tone.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};