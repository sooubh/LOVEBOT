import React from 'react';
import { MoodData, Mood } from '../types';

interface SentimentHeatmapProps {
  moodData: MoodData[];
}

export const SentimentHeatmap: React.FC<SentimentHeatmapProps> = ({ moodData }) => {
  const moods: Mood[] = ['angry', 'sad', 'frustrated', 'neutral', 'happy'];
  
  // Get last 14 days
  const days = Array.from({ length: 14 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - i);
    return date.toISOString().split('T')[0];
  }).reverse();

  const getMoodIntensity = (date: string, mood: Mood): number => {
    const dayMoods = moodData.filter(m => m.date === date && m.mood === mood);
    if (dayMoods.length === 0) return 0;
    return dayMoods.reduce((sum, m) => sum + m.intensity, 0) / dayMoods.length / 10;
  };

  const getMoodColor = (intensity: number): string => {
    if (intensity === 0) return 'bg-white/5';
    if (intensity < 0.3) return 'bg-green-500/20';
    if (intensity < 0.6) return 'bg-yellow-500/40';
    if (intensity < 0.8) return 'bg-orange-500/60';
    return 'bg-red-500/80';
  };

  const getMoodEmoji = (mood: Mood): string => {
    const emojis: Record<Mood, string> = {
      angry: '😠',
      sad: '😢',
      frustrated: '😤',
      neutral: '😐',
      happy: '😊',
      confused: '😕'
    };
    return emojis[mood];
  };

  return (
    <div className="bg-white/5 rounded-xl p-4 border border-white/10">
      <h3 className="text-white font-medium mb-3 text-sm">Sentiment Heatmap (14 days)</h3>
      
      <div className="space-y-1.5">
        {moods.map((mood) => (
          <div key={mood} className="flex items-center space-x-2">
            <div className="flex items-center space-x-2 w-16">
              <span className="text-base">{getMoodEmoji(mood)}</span>
              <span className="text-white/70 text-xs capitalize">{mood}</span>
            </div>
            <div className="flex space-x-0.5">
              {days.map((date, dayIndex) => {
                const intensity = getMoodIntensity(date, mood);
                return (
                  <div
                    key={dayIndex}
                    className={`w-3 h-3 rounded-sm ${getMoodColor(intensity)} border border-white/10`}
                    title={`${new Date(date).toLocaleDateString()}: ${mood} (${(intensity * 10).toFixed(1)})`}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-white/50">
        <span>14 days ago</span>
        <span>Today</span>
      </div>

      <div className="mt-2 flex items-center space-x-2">
        <span className="text-xs text-white/50">Less</span>
        <div className="flex space-x-1">
          <div className="w-2.5 h-2.5 rounded-sm bg-white/5 border border-white/10"></div>
          <div className="w-2.5 h-2.5 rounded-sm bg-green-500/20 border border-white/10"></div>
          <div className="w-2.5 h-2.5 rounded-sm bg-yellow-500/40 border border-white/10"></div>
          <div className="w-2.5 h-2.5 rounded-sm bg-orange-500/60 border border-white/10"></div>
          <div className="w-2.5 h-2.5 rounded-sm bg-red-500/80 border border-white/10"></div>
        </div>
        <span className="text-xs text-white/50">More</span>
      </div>

      {moodData.length === 0 && (
        <div className="text-center text-white/50 py-6">
          <div className="text-xl mb-2">🔥</div>
          <p className="text-sm">Start chatting to see your sentiment patterns</p>
        </div>
      )}
    </div>
  );
};