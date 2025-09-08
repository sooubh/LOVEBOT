import React, { useState } from 'react';
import { Send, Mic, MicOff } from 'lucide-react';
import { Tone, Language } from '../types';

interface MessageInputProps {
  onSendMessage: (text: string) => void;
  currentTone: Tone;
  currentLanguage: Language;
  disabled?: boolean;
}

export const MessageInput: React.FC<MessageInputProps> = ({
  onSendMessage,
  currentTone,
  currentLanguage,
  disabled
}) => {
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim() && !disabled) {
      onSendMessage(inputText.trim());
      setInputText('');
    }
  };

  const startListening = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const recognition = new SpeechRecognition();
      
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = currentLanguage === 'hindi' ? 'hi-IN' : 'en-US';

      setIsListening(true);
      recognition.start();

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputText(transcript);
        setIsListening(false);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };
    } else {
      alert('Speech recognition is not supported in your browser.');
    }
  };

  const getPlaceholder = () => {
    const placeholders = {
      english: "Tell me what's bothering you...",
      hindi: "अपनी परेशानी बताएं...",
      hinglish: "Bataiye kya problem hai..."
    };
    return placeholders[currentLanguage];
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center space-x-3">
      <div className="flex-1 relative">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={getPlaceholder()}
          disabled={disabled}
          className="w-full px-6 py-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl 
                   text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-500 
                   focus:border-transparent transition-all duration-200 pr-14"
        />
        <button
          type="button"
          onClick={startListening}
          disabled={disabled || isListening}
          className={`absolute right-4 top-1/2 transform -translate-y-1/2 p-2 rounded-xl transition-all duration-200 ${
            isListening 
              ? 'bg-red-500 text-white animate-pulse' 
              : 'hover:bg-white/10 text-white/60 hover:text-white'
          }`}
          title="Voice input"
        >
          {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>
      </div>
      
      <button
        type="submit"
        disabled={!inputText.trim() || disabled}
        className="p-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 
                 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed
                 text-white rounded-2xl transition-all duration-200 transform hover:scale-105 
                 disabled:transform-none shadow-lg"
        title="Send message"
      >
        <Send className="w-5 h-5" />
      </button>
    </form>
  );
};