import type { CartItem, CouponCode, DigitalProduct } from '../types';

export function formatRupiah(amount: number): string {
  if (amount <= 0) {
    return 'Gratis';
  }
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

export function calculateDiscountPercent(price: number, originalPrice: number | null): number {
  if (!originalPrice || originalPrice <= price || originalPrice <= 0) {
    return 0;
  }
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export interface CartTotals {
  subtotal: number;
  discountAmount: number;
  total: number;
  itemCount: number;
  appliedCoupon: CouponCode | null;
  couponError: string | null;
}

export function calculateCartTotals(
  items: CartItem[],
  products: DigitalProduct[],
  couponCodeInput: string,
  availableCoupons: CouponCode[]
): CartTotals {
  let subtotal = 0;
  let itemCount = 0;

  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);
    if (!product || item.quantity <= 0) continue;
    subtotal += product.price * item.quantity;
    itemCount += item.quantity;
  }

  const normalized = couponCodeInput.trim().toUpperCase();
  if (!normalized) {
    return {
      subtotal,
      discountAmount: 0,
      total: subtotal,
      itemCount,
      appliedCoupon: null,
      couponError: null,
    };
  }

  const found = availableCoupons.find((c) => c.code.toUpperCase() === normalized && c.active);
  if (!found) {
    return {
      subtotal,
      discountAmount: 0,
      total: subtotal,
      itemCount,
      appliedCoupon: null,
      couponError: 'Kode kupon tidak ditemukan atau tidak aktif.',
    };
  }

  if (subtotal < found.minSubtotal) {
    return {
      subtotal,
      discountAmount: 0,
      total: subtotal,
      itemCount,
      appliedCoupon: null,
      couponError: `Minimal belanja ${formatRupiah(found.minSubtotal)} untuk kupon ini.`,
    };
  }

  const discountAmount = Math.round((subtotal * found.discountPercent) / 100);
  return {
    subtotal,
    discountAmount,
    total: Math.max(0, subtotal - discountAmount),
    itemCount,
    appliedCoupon: found,
    couponError: null,
  };
}
