import { describe, it, expect, beforeEach, vi } from 'vitest';
import { analyzeListingText, TextAnalysisResult } from './text-analyzer';

describe('AI Text Analyzer', () => {
  describe('analyzeListingText', () => {
    it('should identify safe listing text', async () => {
      const text = 'Selling BTS photocard from Wings era. Member: Jungkook. Condition: Mint. Price is negotiable.';
      const language = 'en';

      const result = await analyzeListingText(text, language);

      expect(result).toBeDefined();
      expect(result.isSuspicious).toBe(false);
      expect(result.riskLevel).toBe('low');
      expect(result.flags).toEqual([]);
      expect(result.reasoning).toBeDefined();
    });

    it('should detect suspicious urgency language', async () => {
      const text = '급처!! Must sell NOW! First come first serve! Limited time only!';
      const language = 'ko';

      const result = await analyzeListingText(text, language);

      expect(result).toBeDefined();
      expect(result.isSuspicious).toBe(true);
      expect(result.riskLevel).toMatch(/medium|high/);
      expect(result.flags).toContain('urgent_language');
      expect(result.reasoning).toBeDefined();
    });

    it('should detect suspicious payment terms', async () => {
      const text = 'Selling photocard. 선입금 only. No refunds. Payment first, then ship.';
      const language = 'ko';

      const result = await analyzeListingText(text, language);

      expect(result).toBeDefined();
      expect(result.isSuspicious).toBe(true);
      expect(result.flags).toContain('payment_terms');
      expect(result.reasoning).toBeDefined();
    });

    it('should translate Korean text to English', async () => {
      const text = '방탄소년단 포토카드 팝니다. 정국 윙스 앨범.';
      const language = 'ko';

      const result = await analyzeListingText(text, language);

      expect(result).toBeDefined();
      expect(result.translatedText).toBeDefined();
      expect(result.translatedText).toContain('BTS');
      expect(result.translatedText).toContain('photocard');
    });

    it('should handle vague descriptions as suspicious', async () => {
      const text = 'Selling item. Good price. DM me.';
      const language = 'en';

      const result = await analyzeListingText(text, language);

      expect(result).toBeDefined();
      expect(result.isSuspicious).toBe(true);
      expect(result.flags).toContain('vague_description');
      expect(result.reasoning).toBeDefined();
    });

    it('should detect multiple red flags', async () => {
      const text = '급처!!! 선입금만 가능. No refunds. First come first serve!!!';
      const language = 'ko';

      const result = await analyzeListingText(text, language);

      expect(result).toBeDefined();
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

      const result = await analyzeListingText(text, language);

      expect(result).toBeDefined();
      expect(result.translatedText).toBeDefined();
    });

    it('should handle Chinese text', async () => {
      const text = '出售防弹少年团照片卡。田柾国，Wings专辑。';
      const language = 'zh';

      const result = await analyzeListingText(text, language);

      expect(result).toBeDefined();
      expect(result.translatedText).toBeDefined();
    });
  });
});
