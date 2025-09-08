import { Message, MoodData } from '../types';

export class StorageService {
  private readonly CHAT_HISTORY_KEY = 'ai_friend_bot_chat_history';
  private readonly MOOD_DATA_KEY = 'ai_friend_bot_mood_data';

  saveChatHistory(messages: Message[]): void {
    try {
      localStorage.setItem(this.CHAT_HISTORY_KEY, JSON.stringify(messages));
    } catch (error) {
      console.error('Failed to save chat history:', error);
    }
  }

  loadChatHistory(): Message[] {
    try {
      const saved = localStorage.getItem(this.CHAT_HISTORY_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error('Failed to load chat history:', error);
      return [];
    }
  }

  saveMoodData(moodData: MoodData[]): void {
    try {
      localStorage.setItem(this.MOOD_DATA_KEY, JSON.stringify(moodData));
    } catch (error) {
      console.error('Failed to save mood data:', error);
    }
  }

  loadMoodData(): MoodData[] {
    try {
      const saved = localStorage.getItem(this.MOOD_DATA_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error('Failed to load mood data:', error);
      return [];
    }
  }

  clearHistory(): void {
    try {
      localStorage.removeItem(this.CHAT_HISTORY_KEY);
      localStorage.removeItem(this.MOOD_DATA_KEY);
    } catch (error) {
      console.error('Failed to clear history:', error);
    }
  }

  exportData(): string {
    const chatHistory = this.loadChatHistory();
    const moodData = this.loadMoodData();
    
    return JSON.stringify({
      chatHistory,
      moodData,
      exportDate: new Date().toISOString()
    }, null, 2);
  }

  importData(jsonData: string): boolean {
    try {
      const data = JSON.parse(jsonData);
      
      if (data.chatHistory) {
        this.saveChatHistory(data.chatHistory);
      }
      
      if (data.moodData) {
        this.saveMoodData(data.moodData);
      }
      
      return true;
    } catch (error) {
      console.error('Failed to import data:', error);
      return false;
    }
  }
}