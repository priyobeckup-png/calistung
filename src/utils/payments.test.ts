import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import test from 'node:test';
import {
  computeAuthoritativeOrderQuote,
  generateLicenseCode,
  mapMidtransStatus,
  signDownloadToken,
  verifyDownloadToken,
  verifyMidtransSignature,
  verifyXenditCallbackToken,
} from './payments.ts';

test('computeAuthoritativeOrderQuote calculates prices strictly from server catalog and applies coupons', () => {
  const result = computeAuthoritativeOrderQuote(
    [{ productId: 'prod-worksheet', quantity: 2 }],
    'kiko10'
  );
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.quote.subtotal, 98000);
    assert.equal(result.quote.discountAmount, 9800);
    assert.equal(result.quote.totalAmount, 88200);
    assert.equal(result.quote.appliedCouponCode, 'KIKO10');
  }

  const appBundle = computeAuthoritativeOrderQuote([
    { productId: 'prod-basic', quantity: 1 },
    { productId: 'prod-plus', quantity: 1 },
    { productId: 'prod-pro', quantity: 1 },
  ]);
  assert.equal(appBundle.ok, true);
  if (appBundle.ok) {
    assert.equal(appBundle.quote.subtotal, 39000 + 69000 + 99000);
  }
});

test('computeAuthoritativeOrderQuote rejects unknown products and invalid quantities', () => {
  assert.equal(
    computeAuthoritativeOrderQuote([{ productId: 'fake-item', quantity: 1 }]).ok,
    false
  );
  assert.equal(
    computeAuthoritativeOrderQuote([{ productId: 'prod-worksheet', quantity: 0 }]).ok,
    false
  );
  assert.equal(
    computeAuthoritativeOrderQuote([{ productId: 'prod-worksheet', quantity: 99 }]).ok,
    false
  );
});

test('verifyMidtransSignature accepts valid SHA-512 and rejects tampered payloads', () => {
  const serverKey = 'SB-Mid-server-test-key';
  const orderId = 'ORD-CAL-1001';
  const statusCode = '200';
  const grossAmount = '49000.00';
  const validSig = crypto
    .createHash('sha512')
    .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
    .digest('hex');

  assert.equal(
    verifyMidtransSignature({ orderId, statusCode, grossAmount, signatureKey: validSig, serverKey }),
    true
  );
  assert.equal(
    verifyMidtransSignature({ orderId, statusCode, grossAmount: '1000.00', signatureKey: validSig, serverKey }),
    false
  );
});

test('verifyXenditCallbackToken verifies exact token and rejects missing token', () => {
  assert.equal(verifyXenditCallbackToken('tok_secret_123', 'tok_secret_123'), true);
  assert.equal(verifyXenditCallbackToken('tok_wrong', 'tok_secret_123'), false);
  assert.equal(verifyXenditCallbackToken(undefined, 'tok_secret_123'), false);
});

test('mapMidtransStatus and download tokens enforce integrity and expiry', () => {
  assert.equal(mapMidtransStatus('settlement'), 'lunas');
  assert.equal(mapMidtransStatus('capture', 'challenge'), 'menunggu_pembayaran');
  assert.equal(mapMidtransStatus('expire'), 'gagal');

  const code = generateLicenseCode('WS80');
  assert.match(code, /^CAL-WS80-[A-F0-9]{4}-[A-F0-9]{4}$/);

  const secret = 'test-signing-secret-xyz';
  const token = signDownloadToken({ slug: 'worksheet-digital-ceria', orderId: 'ORD-1', exp: Date.now() + 60_000 }, secret);
  assert.deepEqual(verifyDownloadToken(token, secret), {
    valid: true,
    slug: 'worksheet-digital-ceria',
    orderId: 'ORD-1',
  });
  assert.equal(verifyDownloadToken(token, 'other-secret').valid, false);

  const expired = signDownloadToken({ slug: 'worksheet-digital-ceria', orderId: 'ORD-1', exp: Date.now() - 1 }, secret);
  assert.equal(verifyDownloadToken(expired, secret).valid, false);
});
