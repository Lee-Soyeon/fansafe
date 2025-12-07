import { Currency } from '@/lib/db/schema';

/**
 * Validate that a number is a valid price value
 */
function validatePrice(value: number, name: string = 'Price'): void {
  if (isNaN(value)) {
    throw new Error(`${name} must be a valid number`);
  }
  if (!isFinite(value)) {
    throw new Error(`${name} must be a finite number`);
  }
  if (value < 0) {
    throw new Error(`${name} cannot be negative`);
  }
}

/**
 * Convert price from dollars to cents
 */
export function dollarsToCents(dollars: number): number {
  validatePrice(dollars, 'Price');
  return Math.round(dollars * 100);
}

/**
 * Convert price from cents to dollars
 */
export function centsToDollars(cents: number): number {
  return cents / 100;
}

/**
 * Format price for display
 */
export function formatPrice(cents: number, currency: string = Currency.USD): string {
  const dollars = centsToDollars(cents);

  const formatters: Record<string, Intl.NumberFormat> = {
    [Currency.USD]: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }),
    [Currency.KRW]: new Intl.NumberFormat('ko-KR', { style: 'currency', currency: 'KRW' }),
    [Currency.JPY]: new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' }),
    [Currency.CNY]: new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' }),
    [Currency.EUR]: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' }),
  };

  const formatter = formatters[currency] || formatters[Currency.USD];
  return formatter.format(dollars);
}

/**
 * Calculate price difference percentage
 */
export function calculatePriceDifference(price: number, averagePrice: number): number {
  if (averagePrice === 0) return 0;
  return Math.round(((price - averagePrice) / averagePrice) * 100);
}

/**
 * Check if price is suspicious (too high or too low)
 */
export function isSuspiciousPrice(
  price: number,
  averagePrice: number,
  threshold: number = 50
): { isSuspicious: boolean; reason?: string } {
  const difference = calculatePriceDifference(price, averagePrice);

  if (Math.abs(difference) > threshold) {
    return {
      isSuspicious: true,
      reason: difference > 0
        ? `Price is ${difference}% higher than average`
        : `Price is ${Math.abs(difference)}% lower than average`,
    };
  }

  return { isSuspicious: false };
}
