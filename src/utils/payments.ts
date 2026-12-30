import crypto from 'node:crypto';

export type PaymentGatewayChoice = 'midtrans' | 'xendit';

export interface ServerCatalogProduct {
  id: string;
  slug: string;
  title: string;
  price: number;
  accessType: 'free' | 'premium';
  productType: 'subscription' | 'download' | 'bundle' | 'license';
  licensePrefix: string;
  downloadableSlug?: string;
}

export interface ServerCoupon {
  code: string;
  discountPercent: number;
  minSubtotal: number;
  active: boolean;
}

export const SERVER_CATALOG_PRODUCTS: ServerCatalogProduct[] = [
  {
    id: 'prod-free',
    slug: 'calistung-free',
    title: 'CALISTUNG Free',
    price: 0,
    accessType: 'free',
    productType: 'subscription',
    licensePrefix: 'FREE',
    downloadableSlug: 'calistung-free-starter',
  },
  {
    id: 'prod-basic',
    slug: 'calistung-basic',
    title: 'CALISTUNG Basic',
    price: 39000,
    accessType: 'premium',
    productType: 'subscription',
    licensePrefix: 'BASIC',
  },
  {
    id: 'prod-plus',
    slug: 'calistung-plus',
    title: 'CALISTUNG Plus',
    price: 69000,
    accessType: 'premium',
    productType: 'subscription',
    licensePrefix: 'PLUS',
  },
  {
    id: 'prod-pro',
    slug: 'calistung-pro',
    title: 'CALISTUNG Pro',
    price: 99000,
    accessType: 'premium',
    productType: 'subscription',
    licensePrefix: 'PRO',
    downloadableSlug: 'worksheet-digital-ceria',
  },
  {
    id: 'prod-worksheet',
    slug: 'worksheet-digital-ceria',
    title: 'Worksheet Digital Ceria (80 Halaman)',
    price: 49000,
    accessType: 'premium',
    productType: 'download',
    licensePrefix: 'WS80',
    downloadableSlug: 'worksheet-digital-ceria',
  },
  {
    id: 'prod-guru',
    slug: 'paket-guru-paud-tk',
    title: 'Paket Guru PAUD & TK',
    price: 189000,
    accessType: 'premium',
    productType: 'license',
    licensePrefix: 'GURU',
    downloadableSlug: 'paket-guru-panduan',
  },
  {
    id: 'prod-bundling',
    slug: 'paket-bundling-keluarga',
    title: 'Paket Bundling Keluarga Hemat',
    price: 149000,
    accessType: 'premium',
    productType: 'bundle',
    licensePrefix: 'BDL',
    downloadableSlug: 'worksheet-digital-ceria',
  },
];

export const SERVER_COUPONS: ServerCoupon[] = [
  { code: 'KIKO10', discountPercent: 10, minSubtotal: 40000, active: true },
  { code: 'BELAJAR20', discountPercent: 20, minSubtotal: 100000, active: true },
];

export interface QuoteLineItem {
  productId: string;
  title: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  accessType: 'free' | 'premium';
  productType: ServerCatalogProduct['productType'];
  downloadableSlug?: string;
  licensePrefix: string;
}

export interface ServerOrderQuote {
  items: QuoteLineItem[];
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  appliedCouponCode: string | null;
  couponError: string | null;
}

export function computeAuthoritativeOrderQuote(
  requestedItems: Array<{ productId: unknown; quantity: unknown }>,
  rawCouponCode?: unknown
): { ok: true; quote: ServerOrderQuote } | { ok: false; error: string } {
  if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
    return { ok: false, error: 'Keranjang belanja kosong.' };
  }
  if (requestedItems.length > 20) {
    return { ok: false, error: 'Terlalu banyak item dalam satu pesanan.' };
  }

  const aggregated = new Map<string, number>();
  for (const entry of requestedItems) {
    if (typeof entry?.productId !== 'string') {
      return { ok: false, error: 'Format produk tidak valid.' };
    }
    const product = SERVER_CATALOG_PRODUCTS.find((p) => p.id === entry.productId);
    if (!product) {
      return { ok: false, error: `Produk tidak ditemukan: ${entry.productId}` };
    }
    const qty = Number(entry.quantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > 10) {
      return { ok: false, error: 'Jumlah item harus berupa angka 1 hingga 10.' };
    }
    aggregated.set(product.id, Math.min(10, (aggregated.get(product.id) || 0) + qty));
  }

  const items: QuoteLineItem[] = [];
  let subtotal = 0;

  for (const [productId, quantity] of aggregated.entries()) {
    const product = SERVER_CATALOG_PRODUCTS.find((p) => p.id === productId)!;
    const lineTotal = product.price * quantity;
    subtotal += lineTotal;
    items.push({
      productId: product.id,
      title: product.title,
      unitPrice: product.price,
      quantity,
      lineTotal,
      accessType: product.accessType,
      productType: product.productType,
      downloadableSlug: product.downloadableSlug,
      licensePrefix: product.licensePrefix,
    });
  }

  let appliedCouponCode: string | null = null;
  let couponError: string | null = null;
  let discountAmount = 0;

  if (typeof rawCouponCode === 'string' && rawCouponCode.trim().length > 0) {
    const normalized = rawCouponCode.trim().toUpperCase();
    const coupon = SERVER_COUPONS.find((c) => c.code === normalized && c.active);
    if (!coupon) {
      couponError = `Kode kupon "${normalized}" tidak ditemukan atau tidak aktif.`;
    } else if (subtotal < coupon.minSubtotal) {
      couponError = `Minimal belanja untuk kupon ${coupon.code} adalah Rp ${coupon.minSubtotal.toLocaleString('id-ID')}.`;
    } else {
      appliedCouponCode = coupon.code;
      discountAmount = Math.round((subtotal * coupon.discountPercent) / 100);
    }
  }

  const totalAmount = Math.max(0, subtotal - discountAmount);
  return {
    ok: true,
    quote: {
      items,
      subtotal,
      discountAmount,
      totalAmount,
      appliedCouponCode,
      couponError,
    },
  };
}

export function safeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyMidtransSignature(params: {
  orderId: string;
  statusCode: string;
  grossAmount: string;
  signatureKey: string;
  serverKey: string;
}): boolean {
  if (
    !params.orderId ||
    !params.statusCode ||
    !params.grossAmount ||
    !params.signatureKey ||
    !params.serverKey
  ) {
    return false;
  }
  const raw = `${params.orderId}${params.statusCode}${params.grossAmount}${params.serverKey}`;
  const expected = crypto.createHash('sha512').update(raw).digest('hex');
  return safeEqualString(expected.toLowerCase(), params.signatureKey.toLowerCase());
}

export function verifyXenditCallbackToken(
  receivedToken: string | undefined,
  configuredToken: string | undefined
): boolean {
  if (!receivedToken || !configuredToken) return false;
  return safeEqualString(receivedToken, configuredToken);
}

export function mapMidtransStatus(
  transactionStatus: string,
  fraudStatus?: string
): 'lunas' | 'menunggu_pembayaran' | 'gagal' {
  const status = transactionStatus.toLowerCase();
  if (status === 'settlement') return 'lunas';
  if (status === 'capture') {
    return fraudStatus?.toLowerCase() === 'challenge' ? 'menunggu_pembayaran' : 'lunas';
  }
  if (status === 'pending') return 'menunggu_pembayaran';
  if (status === 'cancel' || status === 'deny' || status === 'expire' || status === 'failure') {
    return 'gagal';
  }
  return 'menunggu_pembayaran';
}

export function generateLicenseCode(prefix: string): string {
  const token = crypto.randomBytes(4).toString('hex').toUpperCase();
  const cleanPrefix = prefix.replace(/[^A-Z0-9]/gi, '').toUpperCase().slice(0, 6) || 'CAL';
  return `CAL-${cleanPrefix}-${token.slice(0, 4)}-${token.slice(4, 8)}`;
}

export function signDownloadToken(
  payload: { slug: string; orderId: string; exp: number },
  secret: string
): string {
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  return `${body}.${sig}`;
}

export function verifyDownloadToken(
  token: string,
  secret: string,
  nowMs: number = Date.now()
): { valid: true; slug: string; orderId: string } | { valid: false } {
  const parts = token.split('.');
  if (parts.length !== 2) return { valid: false };
  const [body, sig] = parts;
  const expected = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  if (!safeEqualString(sig, expected)) return { valid: false };
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as {
      slug?: unknown;
      orderId?: unknown;
      exp?: unknown;
    };
    if (
      typeof parsed.slug !== 'string' ||
      typeof parsed.orderId !== 'string' ||
      typeof parsed.exp !== 'number' ||
      parsed.exp < nowMs
    ) {
      return { valid: false };
    }
    return { valid: true, slug: parsed.slug, orderId: parsed.orderId };
  } catch {
    return { valid: false };
  }
}
