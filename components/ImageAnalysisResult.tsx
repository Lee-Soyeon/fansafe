'use client';

import { ImageAnalysisResult as ImageAnalysisType } from '@/lib/ai/image-detector';

interface ImageAnalysisResultProps {
  result: ImageAnalysisType;
  imageUrl?: string;
}

export default function ImageAnalysisResult({ result, imageUrl }: ImageAnalysisResultProps) {
  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-success';
    if (score >= 70) return 'text-info';
    if (score >= 50) return 'text-warning';
    return 'text-error';
  };

  const getScoreBadgeColor = (score: number) => {
    if (score >= 90) return 'badge-success';
    if (score >= 70) return 'badge-info';
    if (score >= 50) return 'badge-warning';
    return 'badge-error';
  };

  const getAlertClass = (isLegit: boolean, score: number) => {
    if (isLegit && score >= 70) return 'alert-success';
    if (isLegit && score >= 50) return 'alert-info';
    if (!isLegit && score < 50) return 'alert-error';
    return 'alert-warning';
  };

  const getStatusText = (isLegit: boolean, score: number) => {
    if (isLegit && score >= 90) return 'Highly Authentic';
    if (isLegit && score >= 70) return 'Likely Authentic';
    if (isLegit && score >= 50) return 'Possibly Authentic';
    if (!isLegit && score < 50) return 'Likely Fake or Stolen Image';
    return 'Suspicious - Verification Needed';
  };

  return (
    <div className="card bg-base-100 shadow-xl">
      <div className="card-body">
        <h2 className="card-title">Image Analysis Result</h2>

        {/* Image Preview */}
        {imageUrl && (
          <figure className="mb-4">
            <img
              src={imageUrl}
              alt="Analyzed photocard"
              className="rounded-lg max-h-64 object-contain"
            />
          </figure>
        )}

        {/* Authenticity Alert */}
        <div className={`alert ${getAlertClass(result.isLegit, result.score)}`}>
          <div className="flex items-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              className="stroke-current shrink-0 w-6 h-6"
            >
              {result.isLegit && result.score >= 70 ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              )}
            </svg>
            <div>
              <h3 className="font-bold">{getStatusText(result.isLegit, result.score)}</h3>
              <div className="text-xs">
                Authenticity Score: <span className={getScoreColor(result.score)}>{result.score}/100</span>
              </div>
            </div>
          </div>
        </div>

        {/* Score Progress */}
        <div className="mt-4">
          <div className="flex justify-between mb-1">
            <span className="text-sm font-semibold">Authenticity Score</span>
            <span className={`text-sm font-bold ${getScoreColor(result.score)}`}>
              {result.score}/100
            </span>
          </div>
          <progress
            className={`progress ${getScoreBadgeColor(result.score)} w-full`}
            value={result.score}
            max="100"
          />
        </div>

        {/* Flags */}
        {result.flags.length > 0 && (
          <div className="mt-4">
            <h3 className="font-semibold mb-2">Detected Issues:</h3>
            <div className="flex flex-wrap gap-2">
              {result.flags.map((flag, index) => (
                <div key={index} className="badge badge-outline badge-warning">
                  {flag.replace(/_/g, ' ')}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reason */}
        <div className="mt-4">
          <h3 className="font-semibold mb-2">Analysis Details:</h3>
          <div className="bg-base-200 p-3 rounded-lg">
            <p className="text-sm">{result.reason}</p>
          </div>
        </div>

        {/* Legitimacy Badge */}
        <div className="card-actions justify-end mt-4">
          <div className={`badge ${getScoreBadgeColor(result.score)} badge-lg`}>
            {result.isLegit ? 'LEGITIMATE' : 'SUSPICIOUS'}
          </div>
        </div>
      </div>
    </div>
  );
}
