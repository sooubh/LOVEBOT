import React, { useState } from 'react';
import { MoodChart } from './MoodChart';
import { SentimentHeatmap } from './SentimentHeatmap';
import { ChatHistory } from './ChatHistory';
import { AIAnalysis } from './AIAnalysis';
import { Message, MoodData } from '../types';
import { StoredAIResponse } from '../services/AIService';
import { BarChart3, Calendar, History, Trash2, ChevronLeft, ChevronRight, Brain } from 'lucide-react';

interface SidebarProps {
  moodData: MoodData[];
  messages: Message[];
  onClearHistory: () => void;
  latestAIResponse: StoredAIResponse | null;
}

export const Sidebar: React.FC<SidebarProps> = ({
  moodData,
  messages,
  onClearHistory,
  latestAIResponse
}) => {
  const [activeTab, setActiveTab] = useState<'analysis' | 'mood' | 'heatmap' | 'history'>('analysis');
  const [isCollapsed, setIsCollapsed] = useState(false);

  const tabs = [
    { key: 'analysis', label: 'AI Analysis', icon: <Brain className="w-4 h-4" /> },
    { key: 'mood', label: 'Mood Chart', icon: <BarChart3 className="w-4 h-4" /> },
    { key: 'heatmap', label: 'Sentiment', icon: <Calendar className="w-4 h-4" /> },
    { key: 'history', label: 'History', icon: <History className="w-4 h-4" /> },
  ];

  return (
    <div className={`bg-white/10 backdrop-blur-md border-l border-white/20 transition-all duration-300 ${
      isCollapsed ? 'w-16' : 'w-96'
    }`}>
      {/* Collapse Toggle */}
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        {!isCollapsed && <h2 className="text-white font-semibold">Analytics</h2>}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-2 hover:bg-white/10 rounded-xl transition-colors"
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? (
            <ChevronLeft className="w-5 h-5 text-white/70" />
          ) : (
            <ChevronRight className="w-5 h-5 text-white/70" />
          )}
        </button>
      </div>

      {!isCollapsed && (
        <>
          {/* Tabs */}
          <div className="flex border-b border-white/10">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 text-sm font-medium
                          transition-all duration-200 ${
                  activeTab === tab.key
                    ? 'bg-white/10 text-white border-b-2 border-purple-400'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                {tab.icon}
                <span className="hidden lg:inline">{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-auto">
            {activeTab === 'analysis' && (
              <div className="p-3">
                <AIAnalysis latestAIResponse={latestAIResponse} />
              </div>
            )}
            
            {activeTab === 'mood' && (
              <div className="p-3">
                <MoodChart moodData={moodData} />
              </div>
            )}
            
            {activeTab === 'heatmap' && (
              <div className="p-3">
                <SentimentHeatmap moodData={moodData} />
              </div>
            )}
            
            {activeTab === 'history' && (
              <div className="p-3">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-white font-medium text-sm">Chat History</h3>
                  {messages.length > 0 && (
                    <button
                      onClick={onClearHistory}
                      className="p-1.5 hover:bg-red-500/20 rounded-lg transition-colors group"
                      title="Clear all history"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-white/50 group-hover:text-red-400" />
                    </button>
                  )}
                </div>
                <ChatHistory messages={messages} />
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};