export type Tone = 'gentle' | 'romantic' | 'funny';
export type Language = 'english' | 'hindi' | 'hinglish';
export type Mood = 'angry' | 'sad' | 'frustrated' | 'happy' | 'neutral' | 'confused';

export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: string;
  tone: Tone;
  language: Language;
  aiAnalysis?: {
    reason: string;
    suggestions: {
      gentle: string;
      romantic: string;
      funny: string;
    };
  };
}

export interface MoodData {
  date: string;
  mood: Mood;
  intensity: number; // 1-10
  message: string;
}

export interface AIResponse {
  reason: string;
  reply: string;
  suggestions: {
    gentle: string;
    romantic: string;
    funny: string;
  };
}

export interface SentimentAnalysis {
  mood: Mood;
  intensity: number;
  confidence: number;
}