import React, { useState } from 'react';
import { Settings, Key, ExternalLink, AlertCircle } from 'lucide-react';

interface ApiSetupProps {
  onApiConfigured: () => void;
}

export const ApiSetup: React.FC<ApiSetupProps> = ({ onApiConfigured }) => {
  const [apiToken, setApiToken] = useState('');
  const [isConfiguring, setIsConfiguring] = useState(false);
  const [showSetup, setShowSetup] = useState(false);

  const handleSaveToken = () => {
    if (apiToken.trim()) {
      console.log('Saving API token to localStorage');
      // In a real app, you'd want to securely store this
      localStorage.setItem('hf_api_token', apiToken.trim());
      setIsConfiguring(false);
      console.log('Calling onApiConfigured callback');
      onApiConfigured();
    }
  };

  const hasToken = localStorage.getItem('hf_api_token') || import.meta.env.VITE_HUGGINGFACE_API_TOKEN !== 'your_huggingface_token_here';

  console.log('ApiSetup render:', { hasToken, showSetup, apiToken: apiToken.trim() });

  if (hasToken && !showSetup) {
    return (
      <div className="fixed top-4 right-4 z-50">
        <button
          onClick={() => setShowSetup(true)}
          className="p-2 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 text-white/70 hover:text-white hover:bg-white/20 transition-all"
          title="API Settings"
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 p-6 max-w-md w-full">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-semibold text-lg flex items-center gap-2">
            <Key className="w-5 h-5" />
            Hugging Face API Configuration Required
          </h3>
          {hasToken && (
            <button
              onClick={() => setShowSetup(false)}
              className="text-white/50 hover:text-white"
            >
              ✕
            </button>
          )}
        </div>

        <div className="space-y-4">
          <div className="bg-blue-500/20 border border-blue-400/30 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-blue-400 mt-0.5" />
              <div>
                <p className="text-blue-200 text-sm font-medium mb-1">Hugging Face API Token Required</p>
                <p className="text-blue-200/80 text-xs">
                  This app requires a Hugging Face API token to access the GPT-OSS-120B model. No mock responses are available.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-white/80 text-sm font-medium mb-2">
                Hugging Face API Token
              </label>
              <input
                type="password"
                value={apiToken}
                onChange={(e) => setApiToken(e.target.value)}
                placeholder="hf_xxxxxxxxxxxxxxxxxxxxxxxxx"
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div className="flex items-center justify-between">
              <a
                href="https://huggingface.co/settings/tokens"
                target="_blank"
                rel="noopener noreferrer"
                className="text-purple-400 hover:text-purple-300 text-sm flex items-center gap-1"
              >
                Get API Token <ExternalLink className="w-3 h-3" />
              </a>
              
              <button
                onClick={handleSaveToken}
                disabled={!apiToken.trim()}
                className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed text-white rounded-xl text-sm font-medium transition-all"
              >
                Save & Continue
              </button>
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-2 text-xs text-white/50">
          <p>• Using Google Generative AI API</p>
          <p>• Model: gemini-2.0-flash-exp</p>
          <p>• Free tier: 15 requests/minute</p>
          <p>• No fallback responses available</p>
        </div>
      </div>
    </div>
  );
};