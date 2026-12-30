import type { OrderRecord } from '../types';

export interface AdminRevenueSummary {
  totalOrders: number;
  paidOrdersCount: number;
  pendingOrdersCount: number;
  failedOrdersCount: number;
  grossRevenue: number;
  totalDiscounts: number;
}

export function computeAdminOrderSummary(orders: OrderRecord[]): AdminRevenueSummary {
  let paidOrdersCount = 0;
  let pendingOrdersCount = 0;
  let failedOrdersCount = 0;
  let grossRevenue = 0;
  let totalDiscounts = 0;

  for (const ord of orders) {
    if (ord.status === 'lunas') {
      paidOrdersCount += 1;
      grossRevenue += ord.totalAmount;
      totalDiscounts += ord.discountAmount;
    } else if (ord.status === 'gagal') {
      failedOrdersCount += 1;
    } else {
      pendingOrdersCount += 1;
    }
  }

  return {
    totalOrders: orders.length,
    paidOrdersCount,
    pendingOrdersCount,
    failedOrdersCount,
    grossRevenue,
    totalDiscounts,
  };
}

/**
 * Escapes CSV cell values and defends against spreadsheet formula injection.
 */
export function escapeCsvCell(value: string | number): string {
  let text = String(value);
  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }
  const escaped = text.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function buildOrdersCsv(orders: OrderRecord[]): string {
  const headers = ['Referensi', 'Pembeli', 'Produk', 'Total_Rp', 'Diskon_Rp', 'Gateway', 'Status', 'Tanggal'];
  const rows = orders.map((o) =>
    [
      o.id,
      o.customerName,
      o.productTitles.join(' | '),
      o.totalAmount,
      o.discountAmount,
      o.paymentGateway,
      o.status,
      o.createdAt,
    ]
      .map(escapeCsvCell)
      .join(',')
  );
  return [headers.map(escapeCsvCell).join(','), ...rows].join('\n');
}
