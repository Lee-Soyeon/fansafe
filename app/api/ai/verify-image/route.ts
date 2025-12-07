import { NextRequest, NextResponse } from 'next/server';
import { verifyPhotocardImage } from '@/lib/ai/image-detector';
import { verifyImageSchema } from '@/lib/validations/listing';

/**
 * POST /api/ai/verify-image
 * Verify photocard image authenticity
 * Supports both URL and base64 image data
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Validate input
    const validation = verifyImageSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: validation.error.errors },
        { status: 400 }
      );
    }

    const { imageUrl, imageData } = validation.data;

    // Verify image with AI - supports both URL and base64
    const result = await verifyPhotocardImage({ imageUrl, imageData });

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Image verification error:', error);

    const errorMessage =
      error instanceof Error ? error.message : 'Image verification failed';

    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
