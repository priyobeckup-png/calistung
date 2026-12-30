import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateCartTotals, calculateDiscountPercent, formatRupiah } from './format';
import type { CouponCode, DigitalProduct } from '../types';

const sampleProducts: DigitalProduct[] = [
  {
    id: 'p1',
    slug: 'free',
    title: 'CALISTUNG Free',
    shortDescription: 'Gratis',
    description: 'Gratis',
    category: 'gratis',
    productType: 'subscription',
    accessType: 'free',
    price: 0,
    originalPrice: null,
    highlights: [],
    includedItems: [],
    ageRange: '3-7 tahun',
    isFeatured: false,
    isPublished: true,
    accentColor: 'green',
  },
  {
    id: 'p2',
    slug: 'bundle',
    title: 'Paket Bundling',
    shortDescription: 'Bundle',
    description: 'Bundle',
    category: 'bundling',
    productType: 'bundle',
    accessType: 'premium',
    price: 100000,
    originalPrice: 125000,
    highlights: [],
    includedItems: [],
    ageRange: '3-7 tahun',
    isFeatured: true,
    isPublished: true,
    accentColor: 'orange',
  },
];

const coupons: CouponCode[] = [
  {
    code: 'BELAJAR10',
    discountPercent: 10,
    minSubtotal: 50000,
    description: 'Diskon 10%',
    active: true,
  },
];

test('formatRupiah handles free and paid amounts', () => {
  assert.equal(formatRupiah(0), 'Gratis');
  assert.equal(formatRupiah(49000), 'Rp 49.000');
});

test('calculateDiscountPercent returns rounded percentage', () => {
  assert.equal(calculateDiscountPercent(100000, 125000), 20);
  assert.equal(calculateDiscountPercent(50000, null), 0);
});

test('calculateCartTotals applies valid coupon and rejects below minimum', () => {
  const valid = calculateCartTotals([{ productId: 'p2', quantity: 2 }], sampleProducts, 'belajar10', coupons);
  assert.equal(valid.subtotal, 200000);
  assert.equal(valid.discountAmount, 20000);
  assert.equal(valid.total, 180000);
  assert.equal(valid.couponError, null);

  const invalid = calculateCartTotals([{ productId: 'p1', quantity: 1 }], sampleProducts, 'BELAJAR10', coupons);
  assert.equal(invalid.discountAmount, 0);
  assert.ok(invalid.couponError !== null);
});
