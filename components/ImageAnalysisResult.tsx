'use client';

import { ImageAnalysisResult as ImageAnalysisType } from '@/lib/ai/image-detector';

interface ImageAnalysisResultProps {
  result: ImageAnalysisType;
  imageUrl?: string;
}

export default function ImageAnalysisResult({ result, imageUrl }: ImageAnalysisResultProps) {
  const getScoreStyles = (score: number) => {
    if (score >= 90) {
      return {
        text: 'text-emerald-600',
        bg: 'bg-emerald-500/10',
        border: 'border-emerald-500/30',
        icon: 'text-emerald-500',
        badge: 'bg-emerald-500/20 text-emerald-700 border-emerald-500/30',
        progress: 'from-emerald-400 to-emerald-600',
      };
    }
    if (score >= 70) {
      return {
        text: 'text-blue-600',
        bg: 'bg-blue-500/10',
        border: 'border-blue-500/30',
        icon: 'text-blue-500',
        badge: 'bg-blue-500/20 text-blue-700 border-blue-500/30',
        progress: 'from-blue-400 to-blue-600',
      };
    }
    if (score >= 50) {
      return {
        text: 'text-amber-600',
        bg: 'bg-amber-500/10',
        border: 'border-amber-500/30',
        icon: 'text-amber-500',
        badge: 'bg-amber-500/20 text-amber-700 border-amber-500/30',
        progress: 'from-amber-400 to-amber-600',
      };
    }
    return {
      text: 'text-red-600',
      bg: 'bg-red-500/10',
      border: 'border-red-500/30',
      icon: 'text-red-500',
      badge: 'bg-red-500/20 text-red-700 border-red-500/30',
      progress: 'from-red-400 to-red-600',
    };
  };

  const getStatusText = (isLegit: boolean, score: number) => {
    if (isLegit && score >= 90) return 'Highly Authentic';
    if (isLegit && score >= 70) return 'Likely Authentic';
    if (isLegit && score >= 50) return 'Possibly Authentic';
    if (!isLegit && score < 50) return 'Likely Fake or Stolen Image';
    return 'Suspicious - Verification Needed';
  };

  const styles = getScoreStyles(result.score);

  return (
    <div className="relative w-full max-w-2xl mx-auto">
      {/* Glassmorphism Card */}
      <div className="backdrop-blur-xl bg-white/70 dark:bg-gray-900/70 rounded-3xl shadow-2xl border border-white/20 dark:border-gray-700/30 overflow-hidden">
        <div className="p-8 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold tracking-tight text-gray-900 dark:text-white">
              Image Analysis
            </h2>
            <div className={`px-4 py-2 rounded-full border ${styles.badge} font-medium text-sm tracking-wide`}>
              {result.isLegit ? 'LEGITIMATE' : 'SUSPICIOUS'}
            </div>
          </div>

          {/* Image Preview with Glassmorphism Frame */}
          {imageUrl && (
            <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-gray-50/50 to-gray-100/50 dark:from-gray-800/50 dark:to-gray-900/50 p-1 border border-gray-200/50 dark:border-gray-700/50">
              <div className="relative rounded-xl overflow-hidden bg-white/50 dark:bg-black/30 backdrop-blur-sm">
                <img
                  src={imageUrl}
                  alt="Analyzed photocard"
                  className="w-full max-h-80 object-contain"
                />
              </div>
            </div>
          )}

          {/* Authenticity Status */}
          <div className={`${styles.bg} ${styles.border} border rounded-2xl p-6 backdrop-blur-sm transition-all duration-300 hover:shadow-lg`}>
            <div className="flex items-start gap-4">
              <div className={`${styles.icon} flex-shrink-0 mt-0.5`}>
                {result.isLegit && result.score >= 70 ? (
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
                      d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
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
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                    />
                  </svg>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className={`text-lg font-semibold ${styles.text} mb-1`}>
                  {getStatusText(result.isLegit, result.score)}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Authenticity Score: <span className={styles.text}>{result.score}/100</span>
                </p>
              </div>
            </div>
          </div>

          {/* Score Progress Bar with Glassmorphism */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Authenticity Score
              </span>
              <span className={`text-lg font-bold ${styles.text}`}>
                {result.score}/100
              </span>
            </div>
            <div className="relative h-3 bg-gray-200/50 dark:bg-gray-700/50 rounded-full overflow-hidden backdrop-blur-sm border border-gray-300/30 dark:border-gray-600/30">
              <div
                className={`h-full bg-gradient-to-r ${styles.progress} transition-all duration-500 ease-out rounded-full shadow-lg`}
                style={{ width: `${result.score}%` }}
              />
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
                    className="inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-medium bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20 backdrop-blur-sm"
                  >
                    {flag.replace(/_/g, ' ')}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Analysis Details */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
              Analysis Details
            </h3>
            <div className="bg-gray-100/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-2xl p-5 border border-gray-200/50 dark:border-gray-700/50">
              <p className="text-sm leading-relaxed text-gray-800 dark:text-gray-200">
                {result.reason}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
