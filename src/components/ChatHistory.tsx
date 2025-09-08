import React from 'react';
import { Message } from '../types';
import { User, Bot, Clock } from 'lucide-react';

interface ChatHistoryProps {
  messages: Message[];
}

export const ChatHistory: React.FC<ChatHistoryProps> = ({ messages }) => {
  const groupedMessages = messages.reduce((groups: { [date: string]: Message[] }, message) => {
    const date = new Date(message.timestamp).toDateString();
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(message);
    return groups;
  }, {});

  if (messages.length === 0) {
    return (
      <div className="text-center text-white/50 py-8">
        <div className="text-2xl mb-2">💬</div>
        <p>No chat history yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-3 max-h-80 overflow-y-auto">
      {Object.entries(groupedMessages).reverse().map(([date, dayMessages]) => (
        <div key={date} className="space-y-2">
          <div className="text-xs text-white/40 font-medium sticky top-0 bg-purple-900/50 px-2 py-1 rounded">
            {date}
          </div>
          {dayMessages.map((message) => (
            <div
              key={message.id}
              className="bg-white/5 rounded-lg p-2.5 border border-white/10 hover:bg-white/10 transition-colors"
            >
              <div className="flex items-center space-x-2 mb-1.5">
                {message.sender === 'user' ? (
                  <User className="w-3 h-3 text-blue-400" />
                ) : (
                  <Bot className="w-3 h-3 text-pink-400" />
                )}
                <span className="text-white/60 text-xs">
                  {message.sender === 'user' ? 'You' : 'AI Bot'}
                </span>
                <Clock className="w-3 h-3 text-white/40" />
                <span className="text-white/40 text-xs">
                  {new Date(message.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <p className="text-white/80 text-xs leading-relaxed">
                {message.text.length > 80 
                  ? `${message.text.substring(0, 80)}...` 
                  : message.text
                }
              </p>
              <div className="flex items-center space-x-2 mt-1.5">
                <span className="text-xs text-white/40 capitalize">{message.tone}</span>
                <span className="text-xs text-white/30">•</span>
                <span className="text-xs text-white/40 capitalize">{message.language}</span>
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};