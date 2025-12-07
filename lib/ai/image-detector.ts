import { openai } from './openai';
import { zodResponseFormat } from 'openai/helpers/zod';
import { z } from 'zod';

export interface ImageAnalysisResult {
  isLegit: boolean;
  score: number; // 0-100
  flags: string[];
  reason: string;
}

// Zod schema for structured output
const ImageAnalysisSchema = z.object({
  isLegit: z.boolean().describe('Whether the image appears to be a legitimate photocard photo'),
  score: z.number().min(0).max(100).describe('Confidence score (0-100) of legitimacy'),
  flags: z.array(z.string()).describe('List of detected issues: no_timestamp, poor_quality, fake_image, screenshot, stock_photo, etc.'),
  reason: z.string().describe('Detailed explanation of the assessment'),
});

/**
 * System prompt for photocard image verification
 */
const VISION_SYSTEM_PROMPT = `You are an expert at verifying K-pop photocard and merchandise authenticity from images.

Your task is to analyze listing images and determine if they are legitimate photos of owned merchandise or potential scams.

# What to Look For:

## LEGITIMATE Images Usually Have:
1. **Timestamp/Verification Note**
   - Visible date (e.g., "2024-12-07")
   - Username or handle written on paper
   - Current date matches recent listing

2. **Real Photo Characteristics**
   - Natural lighting and shadows
   - Slightly imperfect framing (not professional)
   - Background visible (desk, floor, etc.)
   - Camera phone quality (not studio quality)

3. **Photocard Details**
   - Actual physical card visible
   - Proper size and proportions
   - Official print quality
   - Correct logos and text

## SUSPICIOUS Red Flags:

1. **no_timestamp**
   - No date or username verification visible
   - Can't verify ownership or recency

2. **poor_quality**
   - Blurry, pixelated, or low resolution
   - Suspicious print quality
   - Wrong color profile

3. **fake_image**
   - Home-printed appearance
   - Incorrect dimensions or materials
   - Missing official elements
   - Wrong holographic effects

4. **screenshot**
   - UI elements visible (buttons, status bar)
   - Screenshot artifacts
   - Not a direct photo

5. **stock_photo**
   - Professional studio quality
   - Official promotional image
   - Too perfect (no real ownership shown)
   - Found in official sources

# Scoring Guide:
- 90-100: Excellent verification (timestamp + clear photo + authentic card)
- 70-89: Good (clear photo, likely authentic, minor concerns)
- 50-69: Suspicious (missing verification, quality concerns)
- 0-49: Very likely fake or stolen image

# Important:
- Be strict but fair
- Timestamp is critical for verification
- Consider context (some real sellers forget timestamps)
- Err on the side of caution for safety`;

/**
 * Validate image URL
 */
function validateImageUrl(url: string): void {
  if (!url || url.trim().length === 0) {
    throw new Error('Image URL cannot be empty');
  }

  try {
    new URL(url);
  } catch {
    throw new Error('Invalid image URL format');
  }
}

/**
 * Verify photocard image authenticity using OpenAI Vision with Structured Outputs
 */
export async function verifyPhotocardImage(imageUrl: string): Promise<ImageAnalysisResult> {
  validateImageUrl(imageUrl);

  const completion = await openai.beta.chat.completions.parse({
    model: 'gpt-4o-2024-08-06',
    messages: [
      {
        role: 'system',
        content: VISION_SYSTEM_PROMPT,
      },
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: 'Analyze this K-pop photocard/merchandise listing image for authenticity. Check for timestamps, photo quality, and signs of fraud.',
          },
          {
            type: 'image_url',
            image_url: { url: imageUrl },
          },
        ],
      },
    ],
    response_format: zodResponseFormat(ImageAnalysisSchema, 'image_analysis'),
    temperature: 0.2, // Low temperature for consistent analysis
  });

  const result = completion.choices[0].message.parsed;

  if (!result) {
    throw new Error('Failed to parse AI response');
  }

  return result;
}
