import React, { useState } from 'react';
import { Message } from '../types';
import { Copy, ExternalLink, Heart, Smile, User, Bot, MessageSquare } from 'lucide-react';

interface MessageBubbleProps {
  message: Message;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const [copiedSuggestion, setCopiedSuggestion] = useState<string | null>(null);

  const isUser = message.sender === 'user';
  const time = new Date(message.timestamp).toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit' 
  });

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSuggestion(type);
      setTimeout(() => setCopiedSuggestion(null), 2000);
    } catch (error) {
      console.error('Failed to copy text:', error);
    }
  };

  const openWhatsApp = (text: string) => {
    const encodedText = encodeURIComponent(text);
    window.open(`https://wa.me/?text=${encodedText}`, '_blank');
  };

  const getToneIcon = (tone: string) => {
    switch (tone) {
      case 'gentle': return <Heart className="w-3 h-3" />;
      case 'romantic': return <Heart className="w-3 h-3 text-pink-400" />;
      case 'funny': return <Smile className="w-3 h-3 text-yellow-400" />;
      default: return <MessageSquare className="w-3 h-3" />;
    }
  };

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-xs lg:max-w-md xl:max-w-lg ${isUser ? 'order-2' : 'order-1'}`}>
        {/* Message Bubble */}
        <div className={`
          relative px-6 py-4 rounded-2xl shadow-lg backdrop-blur-sm border
          ${isUser 
            ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white border-blue-400/30 ml-4' 
            : 'bg-white/10 text-white border-white/20 mr-4'
          }
        `}>
          {/* User/Bot Icon */}
          <div className={`
            absolute -top-2 w-6 h-6 rounded-full flex items-center justify-center text-xs
            ${isUser 
              ? '-right-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white' 
              : '-left-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white'
            }
          `}>
            {isUser ? <User className="w-3 h-3" /> : <Bot className="w-3 h-3" />}
          </div>

          {/* Message Content */}
          <div className="space-y-2">
            <p className="leading-relaxed">{message.text}</p>
            
            {/* Metadata */}
            <div className={`flex items-center justify-between text-xs ${
              isUser ? 'text-white/70' : 'text-white/50'
            }`}>
              <div className="flex items-center space-x-2">
                {getToneIcon(message.tone)}
                <span className="capitalize">{message.tone}</span>
                <span>•</span>
                <span>{time}</span>
              </div>
            </div>
          </div>
        </div>

        {/* AI Analysis & Suggestions */}
        {!isUser && message.aiAnalysis && (
          <div className="mt-4 space-y-3 mr-4">
            {/* Reason Analysis */}
            <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
              <h4 className="text-white/80 font-medium mb-2 flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                Analysis
              </h4>
              <p className="text-white/70 text-sm leading-relaxed">{message.aiAnalysis.reason}</p>
            </div>

            {/* Suggestions */}
            <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
              <h4 className="text-white/80 font-medium mb-3">Suggested Replies</h4>
              <div className="space-y-3">
                {Object.entries(message.aiAnalysis.suggestions).map(([tone, suggestion]) => (
                  <div key={tone} className="group">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        {getToneIcon(tone)}
                        <span className="text-white/70 text-sm capitalize font-medium">{tone}</span>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => copyToClipboard(suggestion, tone)}
                          className="p-1 hover:bg-white/10 rounded-md transition-colors"
                          title="Copy to clipboard"
                        >
                          <Copy className="w-3 h-3 text-white/50 hover:text-white/80" />
                        </button>
                        <button
                          onClick={() => openWhatsApp(suggestion)}
                          className="p-1 hover:bg-white/10 rounded-md transition-colors"
                          title="Send via WhatsApp"
                        >
                          <ExternalLink className="w-3 h-3 text-white/50 hover:text-white/80" />
                        </button>
                      </div>
                    </div>
                    <p className="text-white/60 text-sm leading-relaxed bg-white/5 rounded-lg p-3 border border-white/10">
                      {suggestion}
                    </p>
                    {copiedSuggestion === tone && (
                      <p className="text-green-400 text-xs mt-1">✓ Copied to clipboard</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};