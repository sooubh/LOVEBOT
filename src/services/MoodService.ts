import { Mood, SentimentAnalysis } from '../types';

export class MoodService {
  analyzeSentiment(text: string): SentimentAnalysis {
    // Simple keyword-based sentiment analysis
    const lowerText = text.toLowerCase();
    
    // Define mood keywords
    const moodKeywords = {
      angry: ['angry', 'mad', 'furious', 'rage', 'hate', 'annoyed', 'irritated', 'pissed', 'upset'],
      sad: ['sad', 'crying', 'tears', 'depressed', 'hurt', 'heartbroken', 'lonely', 'sorrow'],
      frustrated: ['frustrated', 'annoying', 'tired', 'exhausted', 'fed up', 'stress', 'overwhelmed'],
      happy: ['happy', 'joy', 'excited', 'glad', 'cheerful', 'amazing', 'wonderful', 'great'],
      confused: ['confused', 'don\'t understand', 'unclear', 'mixed signals', 'not sure']
    };

    let detectedMood: Mood = 'neutral';
    let maxScore = 0;
    let totalMatches = 0;

    // Check for mood keywords
    Object.entries(moodKeywords).forEach(([mood, keywords]) => {
      const matches = keywords.filter(keyword => lowerText.includes(keyword)).length;
      if (matches > maxScore) {
        maxScore = matches;
        detectedMood = mood as Mood;
      }
      totalMatches += matches;
    });

    // Calculate intensity based on text length and keyword density
    const textLength = text.length;
    const keywordDensity = totalMatches / text.split(' ').length;
    const intensity = Math.min(10, Math.max(1, 
      (maxScore * 3) + 
      (keywordDensity * 20) + 
      (textLength > 100 ? 2 : textLength > 50 ? 1 : 0)
    ));

    const confidence = totalMatches > 0 ? Math.min(0.9, maxScore * 0.3 + keywordDensity * 0.5) : 0.1;

    return {
      mood: detectedMood,
      intensity: Math.round(intensity),
      confidence
    };
  }

  getMoodColor(mood: Mood): string {
    const colors = {
      angry: '#ef4444',      // red
      sad: '#3b82f6',        // blue
      frustrated: '#f97316', // orange
      happy: '#22c55e',      // green
      neutral: '#6b7280',    // gray
      confused: '#8b5cf6'    // purple
    };
    return colors[mood];
  }

  getMoodEmoji(mood: Mood): string {
    const emojis = {
      angry: '😠',
      sad: '😢',
      frustrated: '😤',
      happy: '😊',
      neutral: '😐',
      confused: '😕'
    };
    return emojis[mood];
  }
}