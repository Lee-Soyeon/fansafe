'use client';

import { TextAnalysisResult as TextAnalysisType } from '@/lib/ai/text-analyzer';

interface TextAnalysisResultProps {
  result: TextAnalysisType;
}

export default function TextAnalysisResult({ result }: TextAnalysisResultProps) {
  const getRiskLevelColor = (riskLevel: 'low' | 'medium' | 'high') => {
    switch (riskLevel) {
      case 'low':
        return 'badge-success';
      case 'medium':
        return 'badge-warning';
      case 'high':
        return 'badge-error';
      default:
        return 'badge-neutral';
    }
  };

  const getAlertClass = (riskLevel: 'low' | 'medium' | 'high') => {
    switch (riskLevel) {
      case 'low':
        return 'alert-success';
      case 'medium':
        return 'alert-warning';
      case 'high':
        return 'alert-error';
      default:
        return 'alert-info';
    }
  };

  return (
    <div className="card bg-base-100 shadow-xl">
      <div className="card-body">
        <h2 className="card-title">Text Analysis Result</h2>

        {/* Risk Level Alert */}
        <div className={`alert ${getAlertClass(result.riskLevel)}`}>
          <div className="flex items-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              className="stroke-current shrink-0 w-6 h-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div>
              <h3 className="font-bold">
                {result.isSuspicious ? 'Suspicious Listing Detected' : 'Listing Appears Safe'}
              </h3>
              <div className="text-xs">Risk Level: {result.riskLevel.toUpperCase()}</div>
            </div>
          </div>
        </div>

        {/* Flags */}
        {result.flags.length > 0 && (
          <div className="mt-4">
            <h3 className="font-semibold mb-2">Detected Issues:</h3>
            <div className="flex flex-wrap gap-2">
              {result.flags.map((flag, index) => (
                <div key={index} className="badge badge-outline badge-error">
                  {flag.replace(/_/g, ' ')}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Translated Text */}
        {result.translatedText && (
          <div className="mt-4">
            <h3 className="font-semibold mb-2">Translated Text:</h3>
            <div className="bg-base-200 p-3 rounded-lg">
              <p className="text-sm">{result.translatedText}</p>
            </div>
          </div>
        )}

        {/* Reasoning */}
        <div className="mt-4">
          <h3 className="font-semibold mb-2">Analysis:</h3>
          <div className="bg-base-200 p-3 rounded-lg">
            <p className="text-sm">{result.reasoning}</p>
          </div>
        </div>

        {/* Risk Level Badge */}
        <div className="card-actions justify-end mt-4">
          <div className={`badge ${getRiskLevelColor(result.riskLevel)} badge-lg`}>
            {result.riskLevel.toUpperCase()} RISK
          </div>
        </div>
      </div>
    </div>
  );
}
