export type GatewayChoice = 'midtrans' | 'xendit';

export interface PaymentConfigStatus {
  midtransConfigured: boolean;
  xenditConfigured: boolean;
  isProduction: boolean;
}

export interface CreateOrderRequest {
  items: Array<{ productId: string; quantity: number }>;
  couponCode?: string;
  gateway: GatewayChoice;
  customerName: string;
  customerEmail?: string;
}

export interface ServerOrderResponse {
  order: {
    id: string;
    customerName: string;
    gateway: GatewayChoice | 'gratis';
    status: 'menunggu_pembayaran' | 'lunas' | 'gagal';
    mode: 'free' | 'live' | 'preview';
    subtotal: number;
    discountAmount: number;
    totalAmount: number;
    appliedCouponCode: string | null;
    productIds: string[];
    productTitles: string[];
    licenses: Array<{
      productId: string;
      productTitle: string;
      code: string;
      downloadUrl?: string;
    }>;
    redirectUrl?: string;
    snapToken?: string;
    createdAt: string;
    updatedAt: string;
  };
  notice?: string;
}

export async function fetchPaymentConfig(): Promise<PaymentConfigStatus> {
  const res = await fetch('/api/payments/config');
  if (!res.ok) {
    return { midtransConfigured: false, xenditConfigured: false, isProduction: false };
  }
  return (await res.json()) as PaymentConfigStatus;
}

export async function submitServerOrder(
  payload: CreateOrderRequest
): Promise<{ ok: true; data: ServerOrderResponse } | { ok: false; error: string }> {
  try {
    const res = await fetch('/api/payments/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = (await res.json()) as ServerOrderResponse & { error?: string };
    if (!res.ok) {
      return { ok: false, error: json.error || 'Gagal membuat pesanan di server.' };
    }
    return { ok: true, data: json };
  } catch {
    return { ok: false, error: 'Server pembayaran belum dapat dijangkau. Coba kembali.' };
  }
}
