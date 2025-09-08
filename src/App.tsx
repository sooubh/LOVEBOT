import React, { useState, useEffect, useRef } from 'react';
import { ChatInterface } from './components/ChatInterface';
import { Sidebar } from './components/Sidebar';
import { InputControls } from './components/VoiceControls';
import { ToneSelector } from './components/ToneSelector';
import { LanguageSelector } from './components/LanguageSelector';
import { ApiSetup } from './components/ApiSetup';
import { MoodService } from './services/MoodService';
import { StorageService } from './services/StorageService';
import { AIService } from './services/AIService';
import { Message, Tone, Language, MoodData } from './types';
import { StoredAIResponse } from './services/AIService';
import { MessageSquare, Heart, Bot } from 'lucide-react';

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentTone, setCurrentTone] = useState<Tone>('gentle');
  const [currentLanguage, setCurrentLanguage] = useState<Language>('english');
  const [isListening, setIsListening] = useState(false);
  const [moodData, setMoodData] = useState<MoodData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showApiSetup, setShowApiSetup] = useState(false);
  const [aiService, setAiService] = useState<AIService | null>(null);
  const [latestAIResponse, setLatestAIResponse] = useState<StoredAIResponse | null>(null);
  
  const moodService = useRef(new MoodService());
  const storageService = useRef(new StorageService());

  useEffect(() => {
    const initializeApp = async () => {
      const apiKey = import.meta.env.VITE_GOOGLE_API_KEY;
      
      if (!apiKey || apiKey === 'your_google_api_key_here') {
        setShowApiSetup(true);
        return;
      }

      try {
        const newAiService = new AIService();
        setAiService(newAiService);
        
        // Test the connection
        const isConnected = await newAiService.testConnection();
        console.log('API connection test result:', isConnected);
        
        if (!isConnected) {
          console.error('API connection test failed');
          setShowApiSetup(true);
          return;
        }
        
        // Load existing data
        const savedMessages = storageService.current.loadChatHistory();
        const savedMoodData = storageService.current.loadMoodData();
        setMessages(savedMessages);
        setMoodData(savedMoodData);
        setLatestAIResponse(newAiService.getLatestResponse());
        
      } catch (error) {
        console.error('Failed to initialize AI service:', error);
        setShowApiSetup(true);
      }
    };

    initializeApp();
  }, []);

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;
    
    console.log('handleSendMessage called with:', text);
    console.log('AI service state:', aiService);
    
    if (!aiService) {
      console.error('AI service not initialized');
      return;
    }

    setIsLoading(true);
    
    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      text,
      sender: 'user',
      timestamp: new Date().toISOString(),
      tone: currentTone,
      language: currentLanguage
    };

    console.log('Adding user message:', userMessage);
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);

    try {
      console.log('Calling AI service with:', { text, currentTone, currentLanguage });
      // Get AI response
      const aiResponse = await aiService.generateResponse(
        text,
        currentTone,
        currentLanguage
      );

      console.log('AI response received:', aiResponse);

      // Analyze sentiment
      const sentiment = moodService.current.analyzeSentiment(text);
      const newMoodData: MoodData = {
        date: new Date().toISOString().split('T')[0],
        mood: sentiment.mood,
        intensity: sentiment.intensity,
        message: text
      };

      // Add AI message
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: aiResponse.reply,
        sender: 'ai',
        timestamp: new Date().toISOString(),
        tone: currentTone,
        language: currentLanguage,
        aiAnalysis: {
          reason: aiResponse.reason,
          suggestions: aiResponse.suggestions
        }
      };

      console.log('Adding AI message:', aiMessage);
      const finalMessages = [...updatedMessages, aiMessage];
      const updatedMoodData = [...moodData, newMoodData];

      setMessages(finalMessages);
      setMoodData(updatedMoodData);
      
      // Get the latest stored AI response
      if (aiService) {
        const latestStored = aiService.getLatestResponse();
        setLatestAIResponse(latestStored);
      }

      // Save to storage
      storageService.current.saveChatHistory(finalMessages);
      storageService.current.saveMoodData(updatedMoodData);

    } catch (error) {
      console.error('Error generating AI response:', error);
      
      let errorText = 'Sorry, I encountered an error. Please try again.';
      
      if (error instanceof Error) {
        if (error.message.includes('API token not configured')) {
          errorText = 'API key not configured. Please set up your Google API key.';
        } else if (error.message.includes('Failed to parse AI response')) {
          errorText = 'AI response format error. Please try again.';
        } else if (error.message.includes('No generated text received')) {
          errorText = 'AI service returned empty response. Please try again.';
        } else if (error.message.includes('All AI models are currently unavailable')) {
          errorText = 'All AI models are currently unavailable. Please try again later.';
        } else {
          errorText = `Error: ${error.message}`;
        }
      }
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: errorText,
        sender: 'ai',
        timestamp: new Date().toISOString(),
        tone: currentTone,
        language: currentLanguage
      };

      const finalMessages = [...updatedMessages, errorMessage];
      setMessages(finalMessages);
      storageService.current.saveChatHistory(finalMessages);
    }

    setIsLoading(false);
  };

  const clearHistory = () => {
    setMessages([]);
    setMoodData([]);
    storageService.current.clearHistory();
  };

  const handleApiConfigured = () => {
    setShowApiSetup(false);
    // Initialize AI service after API is configured
    try {
      const newAiService = new AIService();
      setAiService(newAiService);
      
      // Load the latest AI response if available
      const latestStored = newAiService.getLatestResponse();
      setLatestAIResponse(latestStored);
    } catch (error) {
      console.error('Failed to initialize AI service after API setup:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex">
      {/* API Setup Modal */}
      {showApiSetup && (
        <ApiSetup onApiConfigured={handleApiConfigured} />
      )}

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col relative">
        {/* Header */}
        <header className="bg-white/10 backdrop-blur-md border-b border-white/20 p-4 sticky top-0 z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full">
                <Bot className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-white text-xl font-bold flex items-center gap-2">
                  AI Friend Bot
                  <Heart className="w-5 h-5 text-pink-400" />
                </h1>
                <p className="text-white/70 text-sm">Your personal chat assistant</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <LanguageSelector 
                currentLanguage={currentLanguage}
                onLanguageChange={setCurrentLanguage}
              />
              <ToneSelector 
                currentTone={currentTone}
                onToneChange={setCurrentTone}
              />
            </div>
          </div>
        </header>

        {/* Chat Interface - Fixed height with scroll */}
        <div className="flex-1 p-4 pb-32">
          <div className="h-[calc(100vh-280px)] overflow-y-auto">
            <ChatInterface 
              messages={messages}
              onSendMessage={handleSendMessage}
              currentTone={currentTone}
              currentLanguage={currentLanguage}
              isLoading={isLoading}
            />
          </div>
        </div>

        {/* Input Controls - Fixed at bottom */}
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-white/5 backdrop-blur-sm border-t border-white/10">
          <InputControls 
            onTranscriptionComplete={handleSendMessage}
            isListening={isListening}
            setIsListening={setIsListening}
            currentLanguage={currentLanguage}
          />
        </div>
      </div>

      {/* Sidebar - Fixed at right */}
      <div className="w-96 bg-white/5 backdrop-blur-sm border-l border-white/20 sticky top-0 h-screen overflow-y-auto">
        <Sidebar 
          moodData={moodData}
          messages={messages}
          onClearHistory={clearHistory}
          latestAIResponse={latestAIResponse}
        />
      </div>
    </div>
  );
}

export default App;