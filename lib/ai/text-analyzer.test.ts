import { describe, it, expect, beforeEach, vi } from 'vitest';
import { analyzeListingText } from './text-analyzer';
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

describe('AI Text Analyzer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('analyzeListingText', () => {
    it('should identify safe listing text', async () => {
      const text = 'Selling BTS photocard from Wings era. Member: Jungkook. Condition: Mint. Price is negotiable.';
      const language = 'en';

      vi.mocked(openai.beta.chat.completions.parse).mockResolvedValue({
        choices: [{
          message: {
            parsed: {
              isSuspicious: false,
              riskLevel: 'low' as const,
              flags: [],
              reasoning: 'Clear, detailed listing with specific information.',
            },
          },
        }],
      } as any);

      const result = await analyzeListingText(text, language);

      expect(result.isSuspicious).toBe(false);
      expect(result.riskLevel).toBe('low');
      expect(result.flags).toEqual([]);
    });

    it('should detect suspicious urgency language', async () => {
      const text = '급처!! Must sell NOW! First come first serve!';
      const language = 'ko';

      vi.mocked(openai.beta.chat.completions.parse).mockResolvedValue({
        choices: [{
          message: {
            parsed: {
              isSuspicious: true,
              riskLevel: 'high' as const,
              flags: ['urgent_language'],
              reasoning: 'Multiple urgent language indicators detected.',
            },
          },
        }],
      } as any);

      const result = await analyzeListingText(text, language);

      expect(result.isSuspicious).toBe(true);
      expect(result.riskLevel).toMatch(/medium|high/);
      expect(result.flags).toContain('urgent_language');
    });

    it('should detect suspicious payment terms', async () => {
      const text = 'Selling photocard. 선입금 only. No refunds.';
      const language = 'ko';

      vi.mocked(openai.beta.chat.completions.parse).mockResolvedValue({
        choices: [{
          message: {
            parsed: {
              isSuspicious: true,
              riskLevel: 'high' as const,
              flags: ['payment_terms'],
              reasoning: 'Suspicious payment requirements detected.',
            },
          },
        }],
      } as any);

      const result = await analyzeListingText(text, language);

      expect(result.isSuspicious).toBe(true);
      expect(result.flags).toContain('payment_terms');
    });

    it('should translate Korean text to English', async () => {
      const text = '방탄소년단 포토카드 팝니다. 정국 윙스 앨범.';
      const language = 'ko';

      vi.mocked(openai.beta.chat.completions.parse).mockResolvedValue({
        choices: [{
          message: {
            parsed: {
              isSuspicious: false,
              riskLevel: 'low' as const,
              flags: [],
              translatedText: 'Selling BTS photocard. Jungkook Wings album.',
              reasoning: 'Clear listing with details.',
            },
          },
        }],
      } as any);

      const result = await analyzeListingText(text, language);

      expect(result.translatedText).toBeDefined();
      expect(result.translatedText).toContain('BTS');
      expect(result.translatedText).toContain('photocard');
    });

    it('should handle vague descriptions as suspicious', async () => {
      const text = 'Selling item. Good price. DM me.';
      const language = 'en';

      vi.mocked(openai.beta.chat.completions.parse).mockResolvedValue({
        choices: [{
          message: {
            parsed: {
              isSuspicious: true,
              riskLevel: 'medium' as const,
              flags: ['vague_description'],
              reasoning: 'Lacks specific details about item, artist, or condition.',
            },
          },
        }],
      } as any);

      const result = await analyzeListingText(text, language);

      expect(result.isSuspicious).toBe(true);
      expect(result.flags).toContain('vague_description');
    });

    it('should detect multiple red flags', async () => {
      const text = '급처!!! 선입금만 가능. No refunds.';
      const language = 'ko';

      vi.mocked(openai.beta.chat.completions.parse).mockResolvedValue({
        choices: [{
          message: {
            parsed: {
              isSuspicious: true,
              riskLevel: 'high' as const,
              flags: ['urgent_language', 'payment_terms'],
              reasoning: 'Multiple red flags: urgency + suspicious payment terms.',
            },
          },
        }],
      } as any);

      const result = await analyzeListingText(text, language);

      expect(result.isSuspicious).toBe(true);
      expect(result.riskLevel).toBe('high');
      expect(result.flags.length).toBeGreaterThan(1);
      expect(result.flags).toContain('urgent_language');
      expect(result.flags).toContain('payment_terms');
    });

    it('should throw error for empty text', async () => {
      await expect(analyzeListingText('', 'en')).rejects.toThrow('Text cannot be empty');
    });

    it('should throw error for too short text', async () => {
      await expect(analyzeListingText('abc', 'en')).rejects.toThrow('Text must be at least 10 characters');
    });

    it('should handle Japanese text', async () => {
      const text = 'BTSのフォトカードを販売します。ジョングク、Wingsアルバム。';
      const language = 'ja';

      vi.mocked(openai.beta.chat.completions.parse).mockResolvedValue({
        choices: [{
          message: {
            parsed: {
              isSuspicious: false,
              riskLevel: 'low' as const,
              flags: [],
              translatedText: 'Selling BTS photocard. Jungkook, Wings album.',
              reasoning: 'Clear listing with details.',
            },
          },
        }],
      } as any);

      const result = await analyzeListingText(text, language);

      expect(result.translatedText).toBeDefined();
    });

    it('should handle Chinese text', async () => {
      const text = '出售防弹少年团照片卡。田柾国，Wings专辑。';
      const language = 'zh';

      vi.mocked(openai.beta.chat.completions.parse).mockResolvedValue({
        choices: [{
          message: {
            parsed: {
              isSuspicious: false,
              riskLevel: 'low' as const,
              flags: [],
              translatedText: 'Selling BTS photocard. Jungkook, Wings album.',
              reasoning: 'Clear listing.',
            },
          },
        }],
      } as any);

      const result = await analyzeListingText(text, language);

      expect(result.translatedText).toBeDefined();
    });
  });
});
