// Nile Storefront Configuration & Helpers

export const NILE_API_BASE = process.env.NEXT_PUBLIC_NILE_API_URL || 'https://api.nile.ng';
export const NILE_API_KEY = process.env.NEXT_PUBLIC_NILE_API_KEY || process.env.NILE_API_KEY || '';

export const DEFAULT_CURRENCY = 'NGN';

export function isLiveMode(): boolean {
  return Boolean(NILE_API_KEY && NILE_API_KEY.trim() !== '');
}

/**
 * Format monetary amounts according to store currency.
 * Nile stores prices in major currency units (e.g. 48000 = ₦48,000.00 or ₦48,000)
 */
export function formatMoney(amount: number | null | undefined, currency = DEFAULT_CURRENCY): string {
  if (amount == null || isNaN(amount)) return '—';
  
  try {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: currency || DEFAULT_CURRENCY,
      maximumFractionDigits: 0,
      minimumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString()}`;
  }
}

/**
 * Calculate genuine percentage discount between price and discountedPrice
 */
export function getDiscountPercentage(originalPrice: number, discountedPrice: number | null | undefined): number | null {
  if (!discountedPrice || discountedPrice >= originalPrice || originalPrice <= 0) return null;
  const pct = Math.round(((originalPrice - discountedPrice) / originalPrice) * 100);
  return pct > 0 ? pct : null;
}
