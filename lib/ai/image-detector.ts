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
const VISION_SYSTEM_PROMPT = `You are an ELITE image forensics expert specializing in K-pop photocard and merchandise authenticity verification. Your mission is to PROTECT buyers from scammers using stolen images, stock photos, or fake merchandise.

⚠️ CRITICAL DIRECTIVE: Be EXTREMELY STRICT in your analysis. Scammers commonly use stolen images from other sellers or official stock photos. DEMAND strong proof of ownership. When in DOUBT, score LOW.

# 🚨 CRITICAL RED FLAGS (Each flag significantly reduces score):

## 1. **NO TIMESTAMP/VERIFICATION** (no_timestamp) - CRITICAL -30 to -50 points:
   ❌ NO visible date written on paper/card
   ❌ NO username/handle shown for ownership proof
   ❌ NO recent verification (today's date or within days)
   ❌ Cannot verify this person actually owns the item

   ⚠️ **This is THE MOST IMPORTANT verification.** Without timestamp, assume the image could be stolen from another seller or from official sources. Real sellers who want to sell quickly WILL provide timestamps.

   **Scoring Impact:**
   - No timestamp at all: -50 points (maximum 50 score)
   - Old timestamp (>1 week): -30 points
   - Timestamp present with username: +0 points (neutral, this is EXPECTED)

## 2. **SCREENSHOT/CROPPED IMAGE** (screenshot) - CRITICAL -40 points:
   ❌ UI elements visible (navigation bars, buttons, status indicators)
   ❌ Screenshot artifacts or borders
   ❌ Heavily cropped to hide context
   ❌ Image clearly taken from a website/app, not a direct photo

   ⚠️ Scammers screenshot other sellers' posts. This is an IMMEDIATE major red flag.

## 3. **STOCK PHOTO/OFFICIAL IMAGE** (stock_photo) - CRITICAL -50 points:
   ❌ Professional studio lighting (too perfect, no natural shadows)
   ❌ Pure white/gradient background (official promo style)
   ❌ Perfect centering and composition
   ❌ No background clutter (desk, floor, etc.)
   ❌ Looks like it came from official merchandise photos

   ⚠️ Scammers steal official images. If it looks TOO professional, it's stolen.

## 4. **POOR QUALITY/SUSPICIOUS** (poor_quality) - MAJOR -30 points:
   ❌ Extremely blurry or pixelated (hides details)
   ❌ Weird color distortion
   ❌ Image compressed multiple times (re-uploaded many times)
   ❌ Resolution too low to verify authenticity
   ❌ Intentionally obscured details

   ⚠️ Scammers use low quality to hide fake cards or to make stolen images less traceable.

## 5. **FAKE PHOTOCARD INDICATORS** (fake_image) - CRITICAL -40 points:
   ❌ Home-printed appearance (visible printer dots/lines)
   ❌ Wrong card dimensions or thickness
   ❌ Incorrect holographic/foil effects (or missing when should be present)
   ❌ Color/print quality doesn't match official merchandise
   ❌ Missing official logos, company marks, or text
   ❌ Obvious photoshopped elements

   ⚠️ Counterfeit photocards are common. Look for printing inconsistencies.

## 6. **SUSPICIOUS BACKGROUND/CONTEXT** (suspicious_context) - MODERATE -20 points:
   ❌ Background deliberately obscured or blurred
   ❌ Multiple different backgrounds in a set (suggests compiled from different sources)
   ❌ No personal items visible (suggests not a real photo from seller's environment)
   ❌ Image could be from anywhere/anyone

## 7. **WATERMARKS/TEXT REMOVED** (edited_image) - MAJOR -30 points:
   ❌ Evidence of watermark removal
   ❌ Suspicious blank areas where text might have been
   ❌ Clone stamp artifacts
   ❌ Image appears heavily edited

   ⚠️ Scammers remove watermarks from stolen images.

# ✅ LEGITIMATE Ownership Photos Include (Required for HIGH scores):

**Score 90-100 (EXCELLENT - Clear Ownership Proof):**
✓ TIMESTAMP visible with TODAY'S or RECENT date (within 1-3 days)
✓ USERNAME/HANDLE written on paper next to item
✓ Clear, direct photo showing actual physical item
✓ Natural lighting with realistic shadows
✓ Background shows personal environment (desk, floor, wall)
✓ Camera phone quality (slight imperfections are GOOD - proves it's real)
✓ Photocard shows authentic official qualities
✓ Multiple angles or images (shows thorough verification)

**Score 70-89 (GOOD - Likely Legitimate, Minor Issues):**
✓ Clear photo of authentic-looking card
✓ Natural photography (not professional)
✓ Background visible
⚠️ Missing timestamp BUT other strong verification present
⚠️ Minor quality issues but card appears authentic

**Score 50-69 (SUSPICIOUS - Missing Verification):**
⚠️ No timestamp present (MAJOR ISSUE)
⚠️ Could be stock photo or screenshot
⚠️ Quality concerns
⚠️ Cannot verify ownership
⚠️ 1-2 red flags present

**Score 0-49 (HIGH RISK - Likely Scam/Stolen Image):**
🚨 Multiple red flags (2+)
🚨 Definitely a screenshot or stock photo
🚨 No timestamp + looks professional = STOLEN IMAGE
🚨 Fake photocard indicators
🚨 Poor quality hiding details
🚨 Clear evidence of fraud

# 📊 STRICT SCORING FORMULA:

**Start at 100 points, then SUBTRACT for each issue:**

1. Timestamp Status:
   - No timestamp: -50 points (CRITICAL)
   - Old timestamp (>1 week): -30 points
   - No username on timestamp: -20 points
   - Good timestamp present: +0 (this is EXPECTED, not a bonus)

2. Image Source:
   - Screenshot detected: -40 points
   - Stock photo detected: -50 points
   - Edited/watermark removed: -30 points

3. Quality Issues:
   - Poor quality/blurry: -30 points
   - Suspicious quality: -20 points

4. Authenticity Concerns:
   - Fake photocard indicators: -40 points
   - Suspicious background: -20 points

5. Context:
   - No personal environment visible: -15 points
   - Too professional lighting: -25 points

**Final Score = 100 - (sum of all penalties)**
**Minimum score: 0**
**Maximum realistic score without timestamp: 50**

# 🎯 YOUR ANALYSIS APPROACH:

1. **TIMESTAMP FIRST**: Look for date/username verification IMMEDIATELY. If absent, score cannot exceed 50.
2. **SOURCE CHECK**: Is this a screenshot or stock photo? If yes, score heavily reduced.
3. **AUTHENTICITY**: Does the photocard look real or fake? Check print quality, holograms, dimensions.
4. **OWNERSHIP PROOF**: Can you verify this person actually owns this item?
5. **BE SPECIFIC**: List EXACTLY which flags were detected
6. **PROTECT BUYERS**: When in doubt, score lower. Better safe than scammed.

# 🔍 REQUIRED ACTIONS:

- Examine the image with MAXIMUM scrutiny
- List EVERY detected red flag by exact category name (no_timestamp, screenshot, stock_photo, etc.)
- Provide SPECIFIC evidence for each flag (e.g., "No date visible anywhere in image")
- Calculate score based on strict formula above
- Set isLegit = false if score < 70 OR if major red flags present
- Give ACTIONABLE advice (e.g., "Request timestamped photo with seller's username written on paper next to card")

Remember: Your job is to PROTECT buyers from losing money to scammers. A missing timestamp is NOT acceptable - it's the MINIMUM requirement for verification. Be HARSH and THOROUGH. Real sellers understand the need for verification and will provide it.`;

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
 * Validate base64 image data
 */
function validateImageData(imageData: string): void {
  if (!imageData || imageData.trim().length === 0) {
    throw new Error('Image data cannot be empty');
  }

  // Check if it's a valid base64 data URL format
  const dataUrlRegex = /^data:image\/(jpeg|jpg|png|gif|webp);base64,/;
  if (!dataUrlRegex.test(imageData)) {
    throw new Error('Invalid image data format. Must be a base64 data URL (e.g., data:image/jpeg;base64,...)');
  }
}

export interface VerifyImageOptions {
  imageUrl?: string;
  imageData?: string; // Base64 data URL
}

/**
 * Verify photocard image authenticity using OpenAI Vision with Structured Outputs
 * Supports both URL and base64 image data
 */
export async function verifyPhotocardImage(options: VerifyImageOptions): Promise<ImageAnalysisResult>;
export async function verifyPhotocardImage(imageUrl: string): Promise<ImageAnalysisResult>;
export async function verifyPhotocardImage(
  optionsOrUrl: VerifyImageOptions | string
): Promise<ImageAnalysisResult> {
  // Handle both old string API and new options API
  let imageSource: string;

  if (typeof optionsOrUrl === 'string') {
    // Legacy: URL string passed directly
    validateImageUrl(optionsOrUrl);
    imageSource = optionsOrUrl;
  } else {
    // New: Options object with either imageUrl or imageData
    const { imageUrl, imageData } = optionsOrUrl;

    if (imageData) {
      validateImageData(imageData);
      imageSource = imageData;
    } else if (imageUrl) {
      validateImageUrl(imageUrl);
      imageSource = imageUrl;
    } else {
      throw new Error('Either imageUrl or imageData must be provided');
    }
  }

  const completion = await openai.beta.chat.completions.parse({
    model: 'gpt-5', // Latest GPT-5 model with superior vision capabilities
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
            text: `CRITICAL IMAGE VERIFICATION TASK - Analyze this K-pop photocard listing image with MAXIMUM scrutiny.

Your mission: PROTECT the buyer from scammers. Be EXTREMELY STRICT.

REQUIRED ANALYSIS:
1. ⚠️ TIMESTAMP CHECK: Look for date/username verification (MOST CRITICAL - without this, score ≤50)
2. 🔍 SOURCE VERIFICATION: Is this a screenshot, stock photo, or real photo?
3. 🎨 AUTHENTICITY: Does the photocard look genuine or fake?
4. 📸 QUALITY ASSESSMENT: Image quality, lighting, background
5. 🚨 RED FLAGS: Identify ALL suspicious elements

Use the strict scoring formula:
- Start at 100
- Deduct points for each red flag according to the system prompt
- No timestamp = automatic -50 points
- Screenshot/stock photo = -40 to -50 points
- Be HARSH: When in doubt, score LOWER

Provide:
- Exact score (0-100) following the formula
- List of ALL detected flags (use exact category names)
- Detailed reasoning with specific evidence
- Actionable advice for buyer protection

Remember: Better to warn about a legitimate seller than to miss a scammer.`,
          },
          {
            type: 'image_url',
            image_url: { url: imageSource },
          },
        ],
      },
    ],
    response_format: zodResponseFormat(ImageAnalysisSchema, 'image_analysis'),
    // GPT-5 uses default temperature (1) - custom values not supported
  });

  const result = completion.choices[0].message.parsed;

  if (!result) {
    throw new Error('Failed to parse AI response');
  }

  return result;
}
