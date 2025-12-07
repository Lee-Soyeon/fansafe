'use client';

import { ImageAnalysisResult as ImageAnalysisType } from '@/lib/ai/image-detector';

interface ImageAnalysisResultProps {
  result: ImageAnalysisType;
  imageUrl?: string;
}

export default function ImageAnalysisResult({ result, imageUrl }: ImageAnalysisResultProps) {
  const getScoreStyles = (score: number) => {
    if (score >= 70) {
      return {
        bg: 'bg-green-50 dark:bg-green-900/20',
        border: 'border-green-200 dark:border-green-800',
        text: 'text-green-700 dark:text-green-400',
        badge: 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400',
        bar: 'bg-green-600',
      };
    }
    if (score >= 50) {
      return {
        bg: 'bg-yellow-50 dark:bg-yellow-900/20',
        border: 'border-yellow-200 dark:border-yellow-800',
        text: 'text-yellow-700 dark:text-yellow-400',
        badge: 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-400',
        bar: 'bg-yellow-600',
      };
    }
    return {
      bg: 'bg-red-50 dark:bg-red-900/20',
      border: 'border-red-200 dark:border-red-800',
      text: 'text-red-700 dark:text-red-400',
      badge: 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400',
      bar: 'bg-red-600',
    };
  };

  const styles = getScoreStyles(result.score);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Verification Result</h3>
        <span className={`px-2.5 py-1 rounded-md text-xs font-medium ${styles.badge}`}>
          {result.isLegit ? 'LEGITIMATE' : 'SUSPICIOUS'}
        </span>
      </div>

      {/* Image Preview */}
      {imageUrl && (
        <div className="rounded-md overflow-hidden bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700">
          <img src={imageUrl} alt="Analyzed" className="w-full max-h-64 object-contain" />
        </div>
      )}

      {/* Status Alert */}
      <div className={`${styles.bg} ${styles.border} border rounded-lg p-3`}>
        <p className={`text-sm font-medium ${styles.text} mb-1`}>
          Score: {result.score}/100
        </p>
        <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div className={`h-full ${styles.bar} transition-all duration-500`} style={{ width: `${result.score}%` }} />
        </div>
      </div>

      {/* Flags */}
      {result.flags.length > 0 && (
        <div>
          <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">Detected Issues:</p>
          <div className="flex flex-wrap gap-1.5">
            {result.flags.map((flag, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-400 rounded text-xs"
              >
                {flag.replace(/_/g, ' ')}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Reason */}
      <div>
        <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Analysis:</p>
        <div className="bg-gray-50 dark:bg-gray-900 rounded-md p-3 border border-gray-200 dark:border-gray-700">
          <p className="text-xs text-gray-800 dark:text-gray-200 leading-relaxed">{result.reason}</p>
        </div>
      </div>
    </div>
  );
}
