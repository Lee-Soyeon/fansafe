import { openai } from './openai';
import { zodResponseFormat } from 'openai/helpers/zod';
import { z } from 'zod';

export interface TextAnalysisResult {
  isSuspicious: boolean;
  riskLevel: 'low' | 'medium' | 'high';
  flags: string[];
  translatedText: string | null;
  reasoning: string;
}

// Zod schema for structured output
const TextAnalysisSchema = z.object({
  isSuspicious: z.boolean().describe('Whether the listing text contains suspicious patterns'),
  riskLevel: z.enum(['low', 'medium', 'high']).describe('Risk level assessment'),
  flags: z.array(z.string()).describe('List of detected red flags: urgent_language, payment_terms, vague_description, etc.'),
  translatedText: z.string().nullable().describe('English translation of non-English text, null if already in English'),
  reasoning: z.string().describe('Explanation of the assessment'),
});

/**
 * System prompt for K-pop trading fraud detection
 */
const SYSTEM_PROMPT = `You are an expert fraud detection AI specializing in K-pop photocard and merchandise trading.

Your task is to analyze listing text and identify potential scam patterns commonly used by fraudsters in the K-pop fan community.

# Common Fraud Indicators:

1. **Urgent Language** (urgent_language):
   - Korean: "급처", "급매", "빨리", "서두르세요"
   - English: "URGENT", "NOW", "ASAP", "limited time", "first come first serve"
   - Japanese: "至急", "すぐ"
   - Chinese: "急售", "快点"

2. **Suspicious Payment Terms** (payment_terms):
   - Korean: "선입금", "환불 불가", "페이먼트 먼저"
   - English: "payment first", "no refunds", "prepayment only", "friends & family only"
   - Japanese: "先払い", "返金不可"
   - Chinese: "先付款", "不退款"

3. **Vague Description** (vague_description):
   - Lack of specific details (no artist, member, era, condition)
   - Generic phrases: "good item", "nice thing", "DM me"
   - Missing important information

4. **Too Good to Be True** (unrealistic_price):
   - Suspiciously low prices for rare items
   - Phrases like "best price", "cheapest ever"

5. **Poor Reputation Signals**:
   - New account warnings
   - "Trust me" statements
   - Avoiding platform protection

# Safe Listings Typically Include:
- Specific artist, member, era/album name
- Clear condition description (mint, good, used)
- Reasonable pricing
- Legitimate contact methods
- Willingness to use platform protection

# Response Guidelines:
- For non-English text, ALWAYS provide English translation
- Be strict but fair - genuine sellers may use some urgency
- Multiple red flags = higher risk
- Context matters: "급처" alone ≠ scam, but "급처 + 선입금" = very suspicious
- Clear, specific listings with details = low risk`;

/**
 * Validate input text
 */
function validateInput(text: string): void {
  if (!text || text.trim().length === 0) {
    throw new Error('Text cannot be empty');
  }
  if (text.trim().length < 10) {
    throw new Error('Text must be at least 10 characters');
  }
}

/**
 * Analyze listing text for fraud patterns using OpenAI Structured Outputs
 */
export async function analyzeListingText(
  text: string,
  language: string
): Promise<TextAnalysisResult> {
  validateInput(text);

  const completion = await openai.beta.chat.completions.parse({
    model: 'gpt-4o-2024-08-06',
    messages: [
      {
        role: 'system',
        content: SYSTEM_PROMPT,
      },
      {
        role: 'user',
        content: `Analyze this K-pop listing text for fraud patterns.

Language: ${language}
Text: ${text}

Provide a thorough fraud risk assessment.`,
      },
    ],
    response_format: zodResponseFormat(TextAnalysisSchema, 'text_analysis'),
    temperature: 0.3, // Lower temperature for more consistent analysis
  });

  const result = completion.choices[0].message.parsed;

  if (!result) {
    throw new Error('Failed to parse AI response');
  }

  return result;
}
