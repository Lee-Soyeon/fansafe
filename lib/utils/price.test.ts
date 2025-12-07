import { describe, it, expect } from 'vitest';
import {
  dollarsToCents,
  centsToDollars,
  formatPrice,
  calculatePriceDifference,
  isSuspiciousPrice,
} from './price';
import { Currency } from '@/lib/db/schema';

describe('Price Utilities', () => {
  describe('dollarsToCents', () => {
    it('should convert dollars to cents', () => {
      expect(dollarsToCents(10)).toBe(1000);
      expect(dollarsToCents(1.50)).toBe(150);
      expect(dollarsToCents(0.01)).toBe(1);
    });

    it('should handle zero', () => {
      expect(dollarsToCents(0)).toBe(0);
    });

    it('should round fractional cents', () => {
      expect(dollarsToCents(10.555)).toBe(1056);
      expect(dollarsToCents(10.554)).toBe(1055);
    });

    it('should handle large amounts', () => {
      expect(dollarsToCents(10000)).toBe(1000000);
    });

    // NEW: Test for negative values (should throw error)
    it('should throw error for negative dollars', () => {
      expect(() => dollarsToCents(-10)).toThrow('Price cannot be negative');
    });

    // NEW: Test for NaN
    it('should throw error for NaN', () => {
      expect(() => dollarsToCents(NaN)).toThrow('Price must be a valid number');
    });

    // NEW: Test for Infinity
    it('should throw error for Infinity', () => {
      expect(() => dollarsToCents(Infinity)).toThrow('Price must be a finite number');
    });
  });

  describe('centsToDollars', () => {
    it('should convert cents to dollars', () => {
      expect(centsToDollars(1000)).toBe(10);
      expect(centsToDollars(150)).toBe(1.5);
      expect(centsToDollars(1)).toBe(0.01);
    });

    it('should handle zero', () => {
      expect(centsToDollars(0)).toBe(0);
    });

    it('should handle large amounts', () => {
      expect(centsToDollars(1000000)).toBe(10000);
    });
  });

  describe('formatPrice', () => {
    it('should format USD prices', () => {
      const result = formatPrice(1000, Currency.USD);
      expect(result).toContain('10');
      expect(result).toMatch(/\$|USD/);
    });

    it('should format KRW prices', () => {
      const result = formatPrice(1000, Currency.KRW);
      expect(result).toContain('10');
    });

    it('should format JPY prices', () => {
      const result = formatPrice(1000, Currency.JPY);
      expect(result).toContain('10');
    });

    it('should format CNY prices', () => {
      const result = formatPrice(1000, Currency.CNY);
      expect(result).toContain('10');
    });

    it('should format EUR prices', () => {
      const result = formatPrice(1000, Currency.EUR);
      expect(result).toContain('10');
    });

    it('should default to USD when no currency specified', () => {
      const result = formatPrice(1000);
      expect(result).toMatch(/\$|USD/);
    });

    it('should handle zero price', () => {
      const result = formatPrice(0, Currency.USD);
      expect(result).toContain('0');
    });
  });

  describe('calculatePriceDifference', () => {
    it('should calculate positive difference', () => {
      expect(calculatePriceDifference(150, 100)).toBe(50);
    });

    it('should calculate negative difference', () => {
      expect(calculatePriceDifference(75, 100)).toBe(-25);
    });

    it('should handle zero difference', () => {
      expect(calculatePriceDifference(100, 100)).toBe(0);
    });

    it('should handle zero average price', () => {
      expect(calculatePriceDifference(100, 0)).toBe(0);
    });

    it('should round to nearest integer', () => {
      expect(calculatePriceDifference(105, 100)).toBe(5);
      expect(calculatePriceDifference(103, 100)).toBe(3);
    });

    it('should handle large differences', () => {
      expect(calculatePriceDifference(500, 100)).toBe(400);
    });
  });

  describe('isSuspiciousPrice', () => {
    it('should flag prices above threshold', () => {
      const result = isSuspiciousPrice(200, 100, 50);
      expect(result.isSuspicious).toBe(true);
      expect(result.reason).toBeDefined();
      expect(result.reason).toContain('100%');
      expect(result.reason).toContain('higher');
    });

    it('should flag prices below threshold', () => {
      const result = isSuspiciousPrice(25, 100, 50);
      expect(result.isSuspicious).toBe(true);
      expect(result.reason).toBeDefined();
      expect(result.reason).toContain('75%');
      expect(result.reason).toContain('lower');
    });

    it('should not flag prices within threshold', () => {
      const result = isSuspiciousPrice(120, 100, 50);
      expect(result.isSuspicious).toBe(false);
      expect(result.reason).toBeUndefined();
    });

    it('should use default threshold of 50%', () => {
      const result = isSuspiciousPrice(160, 100);
      expect(result.isSuspicious).toBe(true);
    });

    it('should handle exact threshold boundary', () => {
      const result = isSuspiciousPrice(150, 100, 50);
      expect(result.isSuspicious).toBe(false);
    });

    it('should handle zero average price', () => {
      const result = isSuspiciousPrice(100, 0, 50);
      expect(result.isSuspicious).toBe(false);
    });

    it('should allow custom threshold', () => {
      const result = isSuspiciousPrice(130, 100, 25);
      expect(result.isSuspicious).toBe(true);
    });
  });
});
