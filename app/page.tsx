'use client';

import { useState } from 'react';
import TextAnalysisForm from '@/components/TextAnalysisForm';
import ImageAnalysisForm from '@/components/ImageAnalysisForm';

type AnalysisMode = 'text' | 'image';

export default function Home() {
  const [mode, setMode] = useState<AnalysisMode>('text');

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Compact Header */}
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="container mx-auto px-4 py-3 max-w-4xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2.5}
                  stroke="currentColor"
                  className="w-5 h-5 text-white"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
                  />
                </svg>
              </div>
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">FanSafe</h1>
            </div>
            <span className="text-xs text-gray-500 dark:text-gray-400">AI Fraud Detection</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 max-w-4xl">
        {/* Compact Hero */}
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-1">
            Protect Your K-pop Trades
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Analyze listings for fraud patterns using AI
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-1 flex gap-1 mb-6">
          <button
            onClick={() => setMode('text')}
            className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              mode === 'text'
                ? 'bg-blue-600 text-white shadow'
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            Text Analysis
          </button>
          <button
            onClick={() => setMode('image')}
            className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              mode === 'image'
                ? 'bg-blue-600 text-white shadow'
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            Image Verification
          </button>
        </div>

        {/* Analysis Forms */}
        <div>
          {mode === 'text' ? <TextAnalysisForm /> : <ImageAnalysisForm />}
        </div>
      </main>

      {/* Compact Footer */}
      <footer className="container mx-auto px-4 py-4 mt-8 max-w-4xl">
        <div className="text-center text-xs text-gray-500 dark:text-gray-400">
          Powered by GPT-4o
        </div>
      </footer>
    </div>
  );
}
