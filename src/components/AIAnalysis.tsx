import React from 'react';
import { StoredAIResponse } from '../services/AIService';
import { Brain, Heart, MessageSquare, Lightbulb, Clock, User } from 'lucide-react';

interface AIAnalysisProps {
  latestResponse: StoredAIResponse | null;
}

export const AIAnalysis: React.FC<AIAnalysisProps> = ({ latestResponse }) => {
  if (!latestResponse) {
    return (
      <div className="bg-white/5 rounded-xl p-4 border border-white/10">
        <div className="text-center text-white/50 py-8">
          <div className="text-2xl mb-2">🤖</div>
          <p className="text-sm">No AI analysis available yet</p>
          <p className="text-xs mt-1">Start a conversation to see AI insights</p>
        </div>
      </div>
    );
  }

  const { userMessage, aiResponse, timestamp, tone, language } = latestResponse;

  return (
    <div className="bg-white/5 rounded-xl p-4 border border-white/10 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-white font-medium text-sm flex items-center gap-2">
          <Brain className="w-4 h-4 text-purple-400" />
          AI Analysis
        </h3>
        <div className="flex items-center gap-2 text-xs text-white/50">
          <Clock className="w-3 h-3" />
          {new Date(timestamp).toLocaleTimeString()}
        </div>
      </div>

      {/* User Message */}
      <div className="bg-white/5 rounded-lg p-3 border border-white/10">
        <div className="flex items-center gap-2 mb-2">
          <User className="w-3 h-3 text-blue-400" />
          <span className="text-white/70 text-xs font-medium">Your Message</span>
        </div>
        <p className="text-white/80 text-sm leading-relaxed">{userMessage}</p>
        <div className="flex items-center gap-2 mt-2">
          <span className="text-xs text-white/40 capitalize">{tone}</span>
          <span className="text-xs text-white/30">•</span>
          <span className="text-xs text-white/40 capitalize">{language}</span>
        </div>
      </div>

      {/* AI Analysis Sections */}
      <div className="space-y-3">
        {/* Reason Analysis */}
        <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-lg p-3 border border-purple-500/20">
          <div className="flex items-center gap-2 mb-2">
            <Brain className="w-3 h-3 text-purple-400" />
            <span className="text-white/70 text-xs font-medium">Why She Might Be Upset</span>
          </div>
          <p className="text-white/80 text-sm leading-relaxed">{aiResponse.reason}</p>
        </div>

        {/* AI Reply */}
        <div className="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 rounded-lg p-3 border border-blue-500/20">
          <div className="flex items-center gap-2 mb-2">
            <MessageSquare className="w-3 h-3 text-blue-400" />
            <span className="text-white/70 text-xs font-medium">AI Response</span>
          </div>
          <p className="text-white/80 text-sm leading-relaxed">{aiResponse.reply}</p>
        </div>

        {/* Suggestions */}
        <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-lg p-3 border border-green-500/20">
          <div className="flex items-center gap-2 mb-3">
            <Lightbulb className="w-3 h-3 text-green-400" />
            <span className="text-white/70 text-xs font-medium">Suggested Replies</span>
          </div>
          <div className="space-y-2">
            {Object.entries(aiResponse.suggestions).map(([tone, suggestion]) => (
              <div key={tone} className="bg-white/5 rounded p-2 border border-white/10">
                <div className="flex items-center gap-2 mb-1">
                  <Heart className="w-3 h-3 text-pink-400" />
                  <span className="text-white/60 text-xs font-medium capitalize">{tone}</span>
                </div>
                <p className="text-white/70 text-xs leading-relaxed">{suggestion}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Raw JSON Data (Collapsible) */}
      <details className="group">
        <summary className="cursor-pointer text-xs text-white/50 hover:text-white/70 transition-colors">
          <span className="group-open:hidden">📄 View Raw JSON Data</span>
          <span className="hidden group-open:inline">📄 Hide Raw JSON Data</span>
        </summary>
        <div className="mt-2 p-2 bg-black/20 rounded border border-white/10">
          <pre className="text-xs text-white/60 overflow-x-auto">
            {JSON.stringify(latestResponse, null, 2)}
          </pre>
        </div>
      </details>
    </div>
  );
};
