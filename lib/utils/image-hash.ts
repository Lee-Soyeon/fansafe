/**
 * Simple image hash utilities for duplicate detection
 * For production, consider using a more robust library like 'sharp' + 'image-hash'
 */

/**
 * Generate a simple hash from image URL
 * In production, this should be replaced with actual perceptual hashing
 * using image processing libraries
 */
export async function generateImageHash(imageUrl: string): Promise<string> {
  // For now, use a simple hash based on URL
  // TODO: Implement actual perceptual hashing when we process images server-side
  const hash = await simpleHash(imageUrl);
  return hash;
}

/**
 * Simple hash function for strings
 */
async function simpleHash(str: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(str);

  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
  }

  // Fallback for environments without crypto.subtle
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(16);
}

/**
 * Compare two hashes for similarity
 * Returns a similarity score from 0 (completely different) to 1 (identical)
 */
export function compareHashes(hash1: string, hash2: string): number {
  if (hash1 === hash2) return 1;

  // Simple Hamming distance for hex strings
  let differences = 0;
  const maxLength = Math.max(hash1.length, hash2.length);

  for (let i = 0; i < maxLength; i++) {
    if (hash1[i] !== hash2[i]) {
      differences++;
    }
  }

  return 1 - (differences / maxLength);
}

/**
 * Check if two images are likely duplicates
 */
export function isDuplicateImage(hash1: string, hash2: string, threshold: number = 0.95): boolean {
  const similarity = compareHashes(hash1, hash2);
  return similarity >= threshold;
}

/**
 * Extract image dimensions from URL (if available in query params)
 * This is a helper for future image validation
 */
export function extractImageInfo(url: string): { url: string; width?: number; height?: number } {
  try {
    const urlObj = new URL(url);
    const width = urlObj.searchParams.get('w') || urlObj.searchParams.get('width');
    const height = urlObj.searchParams.get('h') || urlObj.searchParams.get('height');

    return {
      url: urlObj.origin + urlObj.pathname,
      width: width ? parseInt(width) : undefined,
      height: height ? parseInt(height) : undefined,
    };
  } catch {
    return { url };
  }
}
