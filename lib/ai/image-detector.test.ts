import { describe, it, expect, beforeEach, vi } from 'vitest';
import { verifyPhotocardImage } from './image-detector';
import { openai } from './openai';

// Mock OpenAI module
vi.mock('./openai', () => ({
  openai: {
    beta: {
      chat: {
        completions: {
          parse: vi.fn(),
        },
      },
    },
  },
}));

describe('AI Image Detector', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('verifyPhotocardImage', () => {
    it('should verify legitimate photocard image', async () => {
      const imageUrl = 'https://example.com/photocard.jpg';

      vi.mocked(openai.beta.chat.completions.parse).mockResolvedValue({
        choices: [{
          message: {
            parsed: {
              isLegit: true,
              score: 95,
              flags: [],
              reason: 'Clear photocard image with proper timestamp and lighting. No signs of forgery.',
            },
          },
        }],
      } as any);

      const result = await verifyPhotocardImage(imageUrl);

      expect(result.isLegit).toBe(true);
      expect(result.score).toBeGreaterThanOrEqual(90);
      expect(result.flags).toEqual([]);
      expect(result.reason).toBeDefined();
    });

    it('should detect missing timestamp', async () => {
      const imageUrl = 'https://example.com/photocard-no-timestamp.jpg';

      vi.mocked(openai.beta.chat.completions.parse).mockResolvedValue({
        choices: [{
          message: {
            parsed: {
              isLegit: false,
              score: 60,
              flags: ['no_timestamp'],
              reason: 'No visible timestamp or verification note in the image.',
            },
          },
        }],
      } as any);

      const result = await verifyPhotocardImage(imageUrl);

      expect(result.isLegit).toBe(false);
      expect(result.flags).toContain('no_timestamp');
      expect(result.score).toBeLessThan(70);
    });

    it('should detect poor quality/fake image', async () => {
      const imageUrl = 'https://example.com/fake-photocard.jpg';

      vi.mocked(openai.beta.chat.completions.parse).mockResolvedValue({
        choices: [{
          message: {
            parsed: {
              isLegit: false,
              score: 30,
              flags: ['poor_quality', 'fake_image'],
              reason: 'Low resolution print with wrong color profile. Likely a home-printed fake.',
            },
          },
        }],
      } as any);

      const result = await verifyPhotocardImage(imageUrl);

      expect(result.isLegit).toBe(false);
      expect(result.score).toBeLessThan(50);
      expect(result.flags).toContain('poor_quality');
      expect(result.flags).toContain('fake_image');
    });

    it('should detect screenshot instead of photo', async () => {
      const imageUrl = 'https://example.com/screenshot.jpg';

      vi.mocked(openai.beta.chat.completions.parse).mockResolvedValue({
        choices: [{
          message: {
            parsed: {
              isLegit: false,
              score: 20,
              flags: ['screenshot'],
              reason: 'This is a screenshot of a photocard, not an actual photo. UI elements visible.',
            },
          },
        }],
      } as any);

      const result = await verifyPhotocardImage(imageUrl);

      expect(result.isLegit).toBe(false);
      expect(result.flags).toContain('screenshot');
    });

    it('should detect stock photo/official promo image', async () => {
      const imageUrl = 'https://example.com/official-promo.jpg';

      vi.mocked(openai.beta.chat.completions.parse).mockResolvedValue({
        choices: [{
          message: {
            parsed: {
              isLegit: false,
              score: 40,
              flags: ['stock_photo'],
              reason: 'This appears to be an official promotional image, not a personal photo of owned merchandise.',
            },
          },
        }],
      } as any);

      const result = await verifyPhotocardImage(imageUrl);

      expect(result.isLegit).toBe(false);
      expect(result.flags).toContain('stock_photo');
    });

    it('should validate image with timestamp and username', async () => {
      const imageUrl = 'https://example.com/verified-photocard.jpg';

      vi.mocked(openai.beta.chat.completions.parse).mockResolvedValue({
        choices: [{
          message: {
            parsed: {
              isLegit: true,
              score: 98,
              flags: [],
              reason: 'Excellent verification: visible timestamp, username note, proper lighting, authentic photocard.',
            },
          },
        }],
      } as any);

      const result = await verifyPhotocardImage(imageUrl);

      expect(result.isLegit).toBe(true);
      expect(result.score).toBeGreaterThanOrEqual(95);
    });

    it('should throw error for invalid URL', async () => {
      await expect(verifyPhotocardImage('')).rejects.toThrow('Image URL cannot be empty');
    });

    it('should throw error for malformed URL', async () => {
      await expect(verifyPhotocardImage('not-a-url')).rejects.toThrow('Invalid image URL format');
    });
  });
});
