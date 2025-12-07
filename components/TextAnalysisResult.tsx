'use client';

import { TextAnalysisResult as TextAnalysisType } from '@/lib/ai/text-analyzer';

interface TextAnalysisResultProps {
  result: TextAnalysisType;
}

export default function TextAnalysisResult({ result }: TextAnalysisResultProps) {
  const getRiskLevelStyles = (riskLevel: 'low' | 'medium' | 'high') => {
    switch (riskLevel) {
      case 'low':
        return {
          bg: 'bg-emerald-500/10',
          border: 'border-emerald-500/30',
          text: 'text-emerald-600',
          icon: 'text-emerald-500',
          badge: 'bg-emerald-500/20 text-emerald-700 border-emerald-500/30',
        };
      case 'medium':
        return {
          bg: 'bg-amber-500/10',
          border: 'border-amber-500/30',
          text: 'text-amber-600',
          icon: 'text-amber-500',
          badge: 'bg-amber-500/20 text-amber-700 border-amber-500/30',
        };
      case 'high':
        return {
          bg: 'bg-red-500/10',
          border: 'border-red-500/30',
          text: 'text-red-600',
          icon: 'text-red-500',
          badge: 'bg-red-500/20 text-red-700 border-red-500/30',
        };
      default:
        return {
          bg: 'bg-gray-500/10',
          border: 'border-gray-500/30',
          text: 'text-gray-600',
          icon: 'text-gray-500',
          badge: 'bg-gray-500/20 text-gray-700 border-gray-500/30',
        };
    }
  };

  const styles = getRiskLevelStyles(result.riskLevel);

  return (
    <div className="relative w-full max-w-2xl mx-auto">
      {/* Glassmorphism Card */}
      <div className="backdrop-blur-xl bg-white/70 dark:bg-gray-900/70 rounded-3xl shadow-2xl border border-white/20 dark:border-gray-700/30 overflow-hidden">
        <div className="p-8 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold tracking-tight text-gray-900 dark:text-white">
              Text Analysis
            </h2>
            <div className={`px-4 py-2 rounded-full border ${styles.badge} font-medium text-sm tracking-wide`}>
              {result.riskLevel.toUpperCase()} RISK
            </div>
          </div>

          {/* Risk Level Alert */}
          <div className={`${styles.bg} ${styles.border} border rounded-2xl p-6 backdrop-blur-sm transition-all duration-300 hover:shadow-lg`}>
            <div className="flex items-start gap-4">
              <div className={`${styles.icon} flex-shrink-0 mt-0.5`}>
                {result.isSuspicious ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    className="w-7 h-7"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                    />
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    className="w-7 h-7"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className={`text-lg font-semibold ${styles.text} mb-1`}>
                  {result.isSuspicious ? 'Suspicious Listing Detected' : 'Listing Appears Safe'}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Risk Level: {result.riskLevel.toUpperCase()}
                </p>
              </div>
            </div>
          </div>

          {/* Flags */}
          {result.flags.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Detected Issues
              </h3>
              <div className="flex flex-wrap gap-2.5">
                {result.flags.map((flag, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-medium bg-red-500/10 text-red-700 dark:text-red-400 border border-red-500/20 backdrop-blur-sm"
                  >
                    {flag.replace(/_/g, ' ')}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Translated Text */}
          {result.translatedText && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Translated Text
              </h3>
              <div className="bg-gray-100/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-2xl p-5 border border-gray-200/50 dark:border-gray-700/50">
                <p className="text-sm leading-relaxed text-gray-800 dark:text-gray-200">
                  {result.translatedText}
                </p>
              </div>
            </div>
          )}

          {/* Reasoning */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
              Analysis Details
            </h3>
            <div className="bg-gray-100/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-2xl p-5 border border-gray-200/50 dark:border-gray-700/50">
              <p className="text-sm leading-relaxed text-gray-800 dark:text-gray-200">
                {result.reasoning}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
