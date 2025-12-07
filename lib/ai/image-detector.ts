import { openai } from './openai';

export interface ImageAnalysisResult {
  isLegit: boolean;
  score: number; // 0-100
  flags: string[];
  reason: string;
}

/**
 * Verify photocard image authenticity using OpenAI Vision with Structured Outputs
 */
export async function verifyPhotocardImage(imageUrl: string): Promise<ImageAnalysisResult> {
  // TODO: Implement with OpenAI Vision + Structured Outputs
  throw new Error('Not implemented');
}
