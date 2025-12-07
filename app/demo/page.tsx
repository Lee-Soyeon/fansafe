import Link from 'next/link';
import TextAnalysisResult from '@/components/TextAnalysisResult';
import ImageAnalysisResult from '@/components/ImageAnalysisResult';

export default function DemoPage() {
  // Sample text analysis results
  const suspiciousTextResult = {
    isSuspicious: true,
    riskLevel: 'high' as const,
    flags: ['urgent_language', 'payment_terms', 'vague_description'],
    translatedText: 'URGENT SALE! Payment must be made first. No refunds. BTS photocard.',
    reasoning:
      'This listing contains multiple red flags: urgent language (급처), requires prepayment (선입금), no refund policy (환불 불가), and lacks specific details about the photocard (no member, era, or condition specified). High risk of fraud.',
  };

  const safeTextResult = {
    isSuspicious: false,
    riskLevel: 'low' as const,
    flags: [],
    translatedText: null,
    reasoning:
      'Listing provides specific details: artist (BTS), member (Jungkook), era (Butter), and condition (mint). No suspicious payment terms or urgent language detected. Price appears reasonable. Low risk.',
  };

  const mediumRiskTextResult = {
    isSuspicious: true,
    riskLevel: 'medium' as const,
    flags: ['urgent_language'],
    translatedText: 'Quick sale! BTS Jungkook Butter photocard, mint condition, $15 with tracked shipping.',
    reasoning:
      'Contains urgent language (급처) but otherwise provides good details and reasonable pricing. Moderate risk - proceed with caution and use platform protection.',
  };

  // Sample image analysis results
  const authenticImageResult = {
    isLegit: true,
    score: 95,
    flags: [],
    reason:
      'Excellent verification: Clear timestamp visible (2024-12-07), username written on paper, natural lighting, proper photocard dimensions, authentic print quality. Very high confidence of legitimacy.',
  };

  const suspiciousImageResult = {
    isLegit: false,
    score: 35,
    flags: ['no_timestamp', 'screenshot', 'poor_quality'],
    reason:
      'Multiple red flags detected: No timestamp or verification note visible, appears to be a screenshot (UI elements detected), image quality is poor and pixelated. High risk of stolen or fake image.',
  };

  const moderateImageResult = {
    isLegit: true,
    score: 72,
    flags: ['no_timestamp'],
    reason:
      'Image shows a real photocard with good quality and proper dimensions, but lacks timestamp verification. Could be legitimate but seller should provide verification photo.',
  };

  return (
    <div className="min-h-screen bg-base-200">
      {/* Header */}
      <div className="navbar bg-base-100 shadow-lg">
        <div className="flex-1">
          <Link href="/" className="btn btn-ghost text-xl">
            FanSafe
          </Link>
        </div>
        <div className="flex-none">
          <Link href="/" className="btn btn-ghost">
            Back to Home
          </Link>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto p-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4">AI Analysis Demo</h1>
          <p className="text-lg text-base-content/70">
            See how our AI detects fraud in K-pop photocard listings
          </p>
        </div>

        {/* Text Analysis Section */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold mb-6">Text Analysis Results</h2>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div>
              <h3 className="text-xl font-semibold mb-3 text-error">High Risk Example</h3>
              <TextAnalysisResult result={suspiciousTextResult} />
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-3 text-warning">Medium Risk Example</h3>
              <TextAnalysisResult result={mediumRiskTextResult} />
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-3 text-success">Low Risk Example</h3>
              <TextAnalysisResult result={safeTextResult} />
            </div>
          </div>
        </section>

        {/* Image Analysis Section */}
        <section>
          <h2 className="text-3xl font-bold mb-6">Image Analysis Results</h2>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div>
              <h3 className="text-xl font-semibold mb-3 text-success">Highly Authentic (95/100)</h3>
              <ImageAnalysisResult result={authenticImageResult} />
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-3 text-info">Possibly Authentic (72/100)</h3>
              <ImageAnalysisResult result={moderateImageResult} />
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-3 text-error">Suspicious (35/100)</h3>
              <ImageAnalysisResult result={suspiciousImageResult} />
            </div>
          </div>
        </section>

        {/* API Testing Section */}
        <section className="mt-12">
          <div className="card bg-base-100 shadow-xl">
            <div className="card-body">
              <h2 className="card-title">API Endpoints</h2>
              <p className="text-base-content/70">
                Try these API endpoints to test the AI analysis:
              </p>
              <div className="mockup-code">
                <pre data-prefix="$"><code>POST /api/ai/verify-text</code></pre>
                <pre data-prefix=">" className="text-warning"><code>{`{"text": "급처! 선입금 필수", "language": "ko"}`}</code></pre>
              </div>
              <div className="mockup-code mt-4">
                <pre data-prefix="$"><code>POST /api/ai/verify-image</code></pre>
                <pre data-prefix=">" className="text-warning"><code>{`{"imageUrl": "https://example.com/photocard.jpg"}`}</code></pre>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
