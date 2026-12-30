import assert from 'node:assert/strict';
import test from 'node:test';
import { buildOrdersCsv, computeAdminOrderSummary, escapeCsvCell } from './adminStats.ts';

test('computeAdminOrderSummary counts revenue only from lunas orders', () => {
  const summary = computeAdminOrderSummary([
    {
      id: 'O1',
      customerName: 'A',
      productTitles: ['WS'],
      totalAmount: 44100,
      discountAmount: 4900,
      status: 'lunas',
      paymentGateway: 'Midtrans',
      createdAt: '2026-12-20',
    },
    {
      id: 'O2',
      customerName: 'B',
      productTitles: ['Pro'],
      totalAmount: 99000,
      discountAmount: 0,
      status: 'menunggu_pembayaran',
      paymentGateway: 'Xendit',
      createdAt: '2026-12-21',
    },
    {
      id: 'O3',
      customerName: 'C',
      productTitles: ['Basic'],
      totalAmount: 39000,
      discountAmount: 0,
      status: 'gagal',
      paymentGateway: 'Midtrans',
      createdAt: '2026-12-22',
    },
  ]);

  assert.equal(summary.totalOrders, 3);
  assert.equal(summary.paidOrdersCount, 1);
  assert.equal(summary.pendingOrdersCount, 1);
  assert.equal(summary.failedOrdersCount, 1);
  assert.equal(summary.grossRevenue, 44100);
  assert.equal(summary.totalDiscounts, 4900);
});

test('escapeCsvCell and buildOrdersCsv neutralize formula injection and quote commas', () => {
  assert.equal(escapeCsvCell('=SUM(A1:A2)'), `"'=SUM(A1:A2)"`);
  assert.equal(escapeCsvCell('Nadia, Raka'), '"Nadia, Raka"');
  const csv = buildOrdersCsv([
    {
      id: 'ORD-1',
      customerName: '+Malicious',
      productTitles: ['Buku, Paket'],
      totalAmount: 10000,
      discountAmount: 0,
      status: 'lunas',
      paymentGateway: 'Gratis',
      createdAt: '2026-12-29',
    },
  ]);
  assert.ok(csv.includes(`"'+Malicious"`));
  assert.ok(csv.includes(`"Buku, Paket"`));
});
