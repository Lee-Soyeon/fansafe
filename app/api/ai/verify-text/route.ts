import { NextRequest, NextResponse } from 'next/server';
import { analyzeListingText } from '@/lib/ai/text-analyzer';
import { verifyTextSchema } from '@/lib/validations/listing';

/**
 * POST /api/ai/verify-text
 * Analyze listing text for fraud patterns
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Validate input
    const validation = verifyTextSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: validation.error.errors },
        { status: 400 }
      );
    }

    const { text, language } = validation.data;

    // Analyze text with AI
    const result = await analyzeListingText(text, language);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Text verification error:', error);

    const errorMessage =
      error instanceof Error ? error.message : 'Text verification failed';

    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
