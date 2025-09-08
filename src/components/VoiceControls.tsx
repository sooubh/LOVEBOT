import React, { useState } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Send } from 'lucide-react';
import { Language } from '../types';

interface InputControlsProps {
  onTranscriptionComplete: (text: string) => void;
  isListening: boolean;
  setIsListening: (listening: boolean) => void;
  currentLanguage: Language;
}

export const InputControls: React.FC<InputControlsProps> = ({
  onTranscriptionComplete,
  isListening,
  setIsListening,
  currentLanguage
}) => {
  const [speechEnabled, setSpeechEnabled] = useState(true);
  const [messageText, setMessageText] = useState('');

  const speakText = (text: string) => {
    if (!speechEnabled || !('speechSynthesis' in window)) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = currentLanguage === 'hindi' ? 'hi-IN' : 'en-US';
    utterance.rate = 0.9;
    utterance.pitch = 1;
    
    speechSynthesis.speak(utterance);
  };

  const handleSendMessage = () => {
    if (messageText.trim()) {
      onTranscriptionComplete(messageText.trim());
      setMessageText('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  React.useEffect(() => {
    // Auto-speak AI responses
    const handleNewMessage = () => {
      // This would be triggered when new AI messages are added
      // Implementation would depend on parent component structure
    };

    return () => {
      if ('speechSynthesis' in window) {
        speechSynthesis.cancel();
      }
    };
  }, []);

  return (
    <div className="flex items-center space-x-4 w-full max-w-4xl mx-auto">
      {/* Text Input */}
      <div className="flex-1 relative">
        <input
          type="text"
          value={messageText}
          onChange={(e) => setMessageText(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type your message here..."
          className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-500 pr-12"
        />
        <button
          onClick={handleSendMessage}
          disabled={!messageText.trim()}
          className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 bg-purple-500 hover:bg-purple-600 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-lg transition-all"
        >
          <Send className="w-4 h-4 text-white" />
        </button>
      </div>

      {/* Voice Controls */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2 text-white/60 text-sm">
          <Mic className="w-4 h-4" />
          <span>Voice</span>
          {isListening && (
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
              <span className="text-red-400">Listening...</span>
            </div>
          )}
        </div>

        <button
          onClick={() => setSpeechEnabled(!speechEnabled)}
          className={`p-2 rounded-xl transition-all duration-200 ${
            speechEnabled 
              ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30' 
              : 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
          }`}
          title={speechEnabled ? 'Disable speech output' : 'Enable speech output'}
        >
          {speechEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}