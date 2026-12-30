import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';
import {
  computeAuthoritativeOrderQuote,
  generateLicenseCode,
  mapMidtransStatus,
  signDownloadToken,
  verifyDownloadToken,
  verifyMidtransSignature,
  verifyXenditCallbackToken,
  type PaymentGatewayChoice,
} from './src/utils/payments.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Ephemeral in-memory HMAC secret fallback when CALISTUNG_SIGNING_SECRET is not provided
const DOWNLOAD_SIGNING_SECRET =
  process.env.CALISTUNG_SIGNING_SECRET || crypto.randomBytes(32).toString('hex');

interface ServerOrderRecord {
  id: string;
  customerName: string;
  gateway: PaymentGatewayChoice | 'gratis';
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
}

const ordersStore = new Map<string, ServerOrderRecord>();

const WORKSHEET_TEMPLATES: Record<
  string,
  { title: string; subtitle: string; isFree: boolean; sections: Array<{ heading: string; items: string[] }> }
> = {
  'calistung-free-starter': {
    title: 'Lembar Kerja Gratis CALISTUNG Free',
    subtitle: 'Pengenalan Vokal, Garis Dasar, dan Hitung Benda (Usia 3–5 Tahun)',
    isFree: true,
    sections: [
      {
        heading: '1. Tebalkan Huruf Vokal',
        items: ['A   A   A   (Apel)', 'I   I   I   (Ikan)', 'U   U   U   (Ular)', 'E   E   E   (Elang)', 'O   O   O   (Obat)'],
      },
      {
        heading: '2. Ikuti Garis dari Kiri ke Kanan',
        items: ['• - - - - - - - - - - •', '• . . . . . . . . . . •', '• ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ •'],
      },
      {
        heading: '3. Hitung Bersama Orang Tua',
        items: ['⭐ ⭐ = ___ bintang', '🍎 🍎 🍎 = ___ apel', '🐟 🐟 🐟 🐟 = ___ ikan'],
      },
    ],
  },
  'worksheet-digital-ceria': {
    title: 'Worksheet Digital Ceria (Ringkasan Cetak Berlisensi)',
    subtitle: 'Latihan Terarah Membaca Suku Kata, Menulis Kata, dan Penjumlahan Visual',
    isFree: false,
    sections: [
      {
        heading: '1. Gabung Suku Kata Terbuka',
        items: ['ba + ju = ________', 'bo + la = ________', 'ku + da = ________', 'ma + ta = ________'],
      },
      {
        heading: '2. Salin Kata Sederhana',
        items: ['ibu  : _______________', 'buku : _______________', 'bola : _______________'],
      },
      {
        heading: '3. Penjumlahan Visual',
        items: ['2 + 3 = ___', '4 + 1 = ___', '5 + 2 = ___', '3 + 4 = ___'],
      },
    ],
  },
  'paket-guru-panduan': {
    title: 'Panduan Ringkas Guru PAUD & TK',
    subtitle: 'Alur Asesmen Awal Adaptif & Rutinitas 15 Menit per Hari',
    isFree: false,
    sections: [
      {
        heading: '1. Prinsip Penempatan Adaptif',
        items: [
          'Amati kemampuan aktual tiap anak secara terpisah untuk Membaca, Menulis, dan Berhitung.',
          'Gunakan pujian spesifik pada usaha anak, bukan label benar atau salah.',
        ],
      },
      {
        heading: '2. Struktur Sesi 15 Menit',
        items: [
          'Menit 1–3: Pemanasan audio huruf atau angka.',
          'Menit 4–10: Latihan terarah atau tracing garis/huruf.',
          'Menit 11–15: Permainan edukasi ringan & stiker apresiasi.',
        ],
      },
    ],
  },
};

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderPrintableWorksheetHtml(slug: string, orderRef?: string): string {
  const tpl = WORKSHEET_TEMPLATES[slug];
  const sectionsHtml = tpl.sections
    .map(
      (sec) => `
      <section style="border:2px dashed #CBD5E1;border-radius:16px;padding:20px;margin-top:20px;">
        <h2 style="margin:0 0 12px;font-size:18px;color:#1E293B;">${escapeHtml(sec.heading)}</h2>
        ${sec.items
          .map(
            (line) =>
              `<p style="margin:12px 0;font-size:20px;letter-spacing:0.06em;color:#334155;">${escapeHtml(line)}</p>`
          )
          .join('')}
      </section>`
    )
    .join('');

  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(tpl.title)}</title>
  <style>
    body { font-family: Nunito, system-ui, sans-serif; background: #FFFDF7; color: #334155; max-width: 760px; margin: 0 auto; padding: 32px; }
    @media print { body { padding: 12px; background: #ffffff; } .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="no-print" style="text-align:right;margin-bottom:16px;">
    <button onclick="window.print()" style="padding:10px 18px;border-radius:999px;border:none;background:#1D4ED8;color:#fff;font-weight:700;cursor:pointer;">Cetak Lembar Kerja</button>
  </div>
  <h1 style="margin:0;color:#1D4ED8;font-size:26px;">${escapeHtml(tpl.title)}</h1>
  <p style="margin:6px 0 0;font-size:14px;color:#475569;">${escapeHtml(tpl.subtitle)}</p>
  ${orderRef ? `<p style="margin:6px 0 0;font-size:12px;color:#64748B;">Referensi: ${escapeHtml(orderRef)}</p>` : ''}
  ${sectionsHtml}
  <p style="margin-top:28px;font-size:12px;color:#64748B;text-align:center;">CALISTUNG — Belajar Seru, Tumbuh Pintar!</p>
</body>
</html>`;
}

function getGatewayEnvStatus() {
  return {
    midtransConfigured: Boolean(process.env.MIDTRANS_SERVER_KEY?.trim()),
    xenditConfigured: Boolean(process.env.XENDIT_SECRET_KEY?.trim()),
    xenditWebhookConfigured: Boolean(process.env.XENDIT_WEBHOOK_TOKEN?.trim()),
    isProduction: process.env.MIDTRANS_IS_PRODUCTION === 'true',
  };
}

function buildDownloadUrl(slug: string, orderId: string): string {
  const token = signDownloadToken(
    { slug, orderId, exp: Date.now() + 1000 * 60 * 60 * 24 * 7 },
    DOWNLOAD_SIGNING_SECRET
  );
  return `/api/downloads/worksheet/${encodeURIComponent(slug)}?token=${encodeURIComponent(token)}`;
}

async function createMidtransSnapTransaction(params: {
  orderId: string;
  totalAmount: number;
  customerName: string;
  customerEmail?: string;
  items: Array<{ productId: string; title: string; unitPrice: number; quantity: number }>;
}): Promise<{ redirectUrl: string; snapToken: string }> {
  const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim() || '';
  const isProd = process.env.MIDTRANS_IS_PRODUCTION === 'true';
  const endpoint = isProd
    ? 'https://app.midtrans.com/snap/v1/transactions'
    : 'https://app.sandbox.midtrans.com/snap/v1/transactions';

  const authHeader = `Basic ${Buffer.from(`${serverKey}:`).toString('base64')}`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: authHeader,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      transaction_details: {
        order_id: params.orderId,
        gross_amount: params.totalAmount,
      },
      customer_details: {
        first_name: params.customerName,
        ...(params.customerEmail ? { email: params.customerEmail } : {}),
      },
      item_details: params.items.map((item) => ({
        id: item.productId,
        price: item.unitPrice,
        quantity: item.quantity,
        name: item.title.slice(0, 50),
      })),
    }),
  });

  if (!response.ok) {
    throw new Error(`Midtrans API error (${response.status})`);
  }
  const data = (await response.json()) as { redirect_url?: string; token?: string };
  if (!data.redirect_url || !data.token) {
    throw new Error('Midtrans response missing redirect_url or token');
  }
  return { redirectUrl: data.redirect_url, snapToken: data.token };
}

async function createXenditInvoice(params: {
  orderId: string;
  totalAmount: number;
  customerName: string;
  customerEmail?: string;
  description: string;
}): Promise<{ redirectUrl: string }> {
  const secretKey = process.env.XENDIT_SECRET_KEY?.trim() || '';
  const authHeader = `Basic ${Buffer.from(`${secretKey}:`).toString('base64')}`;
  const response = await fetch('https://api.xendit.co/v2/invoices', {
    method: 'POST',
    headers: {
      Authorization: authHeader,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      external_id: params.orderId,
      amount: params.totalAmount,
      description: params.description.slice(0, 200),
      currency: 'IDR',
      payer_email: params.customerEmail || undefined,
      customer: { given_names: params.customerName },
    }),
  });

  if (!response.ok) {
    throw new Error(`Xendit API error (${response.status})`);
  }
  const data = (await response.json()) as { invoice_url?: string };
  if (!data.invoice_url) {
    throw new Error('Xendit response missing invoice_url');
  }
  return { redirectUrl: data.invoice_url };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use((_req: Request, res: Response, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });
  app.use(express.json({ limit: '100kb' }));

  // Lightweight health & readiness endpoint
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'calistung', phase: 6 });
  });

  // Public non-secret gateway readiness check
  app.get('/api/payments/config', (_req: Request, res: Response) => {
    const status = getGatewayEnvStatus();
    res.json({
      midtransConfigured: status.midtransConfigured,
      xenditConfigured: status.xenditConfigured,
      isProduction: status.isProduction,
    });
  });

  // Authoritative server-side order creation
  app.post('/api/payments/create-order', async (req: Request, res: Response) => {
    const body = req.body as {
      items?: Array<{ productId: unknown; quantity: unknown }>;
      couponCode?: unknown;
      gateway?: unknown;
      customerName?: unknown;
      customerEmail?: unknown;
    };

    const customerName =
      typeof body?.customerName === 'string' ? body.customerName.trim().slice(0, 80) : '';
    if (!customerName) {
      res.status(400).json({ error: 'Nama orang tua atau pembeli wajib diisi.' });
      return;
    }

    const gatewayChoice: PaymentGatewayChoice =
      body?.gateway === 'xendit' ? 'xendit' : 'midtrans';

    const quoteResult = computeAuthoritativeOrderQuote(body?.items ?? [], body?.couponCode);
    if (!quoteResult.ok) {
      res.status(400).json({ error: quoteResult.error });
      return;
    }

    const { quote } = quoteResult;
    const orderId = `ORD-CAL-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const nowIso = new Date().toISOString();
    const customerEmail =
      typeof body?.customerEmail === 'string' && body.customerEmail.includes('@')
        ? body.customerEmail.trim().slice(0, 160)
        : undefined;

    // Free order: immediately fulfilled & entitled
    if (quote.totalAmount === 0) {
      const licenses = quote.items.map((item) => ({
        productId: item.productId,
        productTitle: item.title,
        code: generateLicenseCode(item.licensePrefix),
        downloadUrl: item.downloadableSlug ? buildDownloadUrl(item.downloadableSlug, orderId) : undefined,
      }));
      const record: ServerOrderRecord = {
        id: orderId,
        customerName,
        gateway: 'gratis',
        status: 'lunas',
        mode: 'free',
        subtotal: quote.subtotal,
        discountAmount: quote.discountAmount,
        totalAmount: 0,
        appliedCouponCode: quote.appliedCouponCode,
        productIds: quote.items.map((i) => i.productId),
        productTitles: quote.items.map((i) => `${i.title}${i.quantity > 1 ? ` x${i.quantity}` : ''}`),
        licenses,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      ordersStore.set(orderId, record);
      res.status(201).json({ order: record });
      return;
    }

    const envStatus = getGatewayEnvStatus();
    const canUseMidtrans = gatewayChoice === 'midtrans' && envStatus.midtransConfigured;
    const canUseXendit = gatewayChoice === 'xendit' && envStatus.xenditConfigured;

    const record: ServerOrderRecord = {
      id: orderId,
      customerName,
      gateway: gatewayChoice,
      status: 'menunggu_pembayaran',
      mode: canUseMidtrans || canUseXendit ? 'live' : 'preview',
      subtotal: quote.subtotal,
      discountAmount: quote.discountAmount,
      totalAmount: quote.totalAmount,
      appliedCouponCode: quote.appliedCouponCode,
      productIds: quote.items.map((i) => i.productId),
      productTitles: quote.items.map((i) => `${i.title}${i.quantity > 1 ? ` x${i.quantity}` : ''}`),
      licenses: [],
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    try {
      if (canUseMidtrans) {
        const snap = await createMidtransSnapTransaction({
          orderId,
          totalAmount: quote.totalAmount,
          customerName,
          customerEmail,
          items: quote.items,
        });
        record.redirectUrl = snap.redirectUrl;
        record.snapToken = snap.snapToken;
      } else if (canUseXendit) {
        const inv = await createXenditInvoice({
          orderId,
          totalAmount: quote.totalAmount,
          customerName,
          customerEmail,
          description: record.productTitles.join(', '),
        });
        record.redirectUrl = inv.redirectUrl;
      }
    } catch {
      res.status(502).json({
        error: 'Gateway pembayaran sementara tidak dapat dijangkau. Coba kembali beberapa saat lagi.',
      });
      return;
    }

    ordersStore.set(orderId, record);
    res.status(201).json({
      order: record,
      notice:
        record.mode === 'preview'
          ? 'Kunci API payment gateway belum diatur pada server. Pesanan dihitung oleh server dan disimpan dengan status Menunggu Pembayaran (lisensi berbayar belum diaktifkan).'
          : undefined,
    });
  });

  app.get('/api/payments/orders/:orderId', (req: Request, res: Response) => {
    const orderId = String(req.params.orderId || '');
    const record = ordersStore.get(orderId);
    if (!record) {
      res.status(404).json({ error: 'Pesanan tidak ditemukan.' });
      return;
    }
    res.json({ order: record });
  });

  // Midtrans Webhook (SHA-512 signature verified; fails closed when key unset)
  app.post('/api/payments/webhooks/midtrans', (req: Request, res: Response) => {
    const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim() || '';
    if (!serverKey) {
      res.status(503).json({ error: 'Midtrans webhook belum dikonfigurasi.' });
      return;
    }

    const payload = req.body as {
      order_id?: string;
      status_code?: string;
      gross_amount?: string;
      signature_key?: string;
      transaction_status?: string;
      fraud_status?: string;
    };

    const valid = verifyMidtransSignature({
      orderId: String(payload?.order_id || ''),
      statusCode: String(payload?.status_code || ''),
      grossAmount: String(payload?.gross_amount || ''),
      signatureKey: String(payload?.signature_key || ''),
      serverKey,
    });

    if (!valid) {
      res.status(403).json({ error: 'Signature Midtrans tidak valid.' });
      return;
    }

    const orderId = String(payload.order_id);
    const existing = ordersStore.get(orderId);
    if (existing) {
      const nextStatus = mapMidtransStatus(
        String(payload.transaction_status || ''),
        payload.fraud_status
      );
      existing.status = nextStatus;
      existing.updatedAt = new Date().toISOString();
      if (nextStatus === 'lunas' && existing.licenses.length === 0) {
        const quoteCheck = computeAuthoritativeOrderQuote(
          existing.productIds.map((productId) => ({ productId, quantity: 1 }))
        );
        if (quoteCheck.ok) {
          existing.licenses = quoteCheck.quote.items.map((item) => ({
            productId: item.productId,
            productTitle: item.title,
            code: generateLicenseCode(item.licensePrefix),
            downloadUrl: item.downloadableSlug ? buildDownloadUrl(item.downloadableSlug, orderId) : undefined,
          }));
        }
      }
      ordersStore.set(orderId, existing);
    }

    res.json({ received: true });
  });

  // Xendit Webhook (x-callback-token verified; fails closed when unset)
  app.post('/api/payments/webhooks/xendit', (req: Request, res: Response) => {
    const configuredToken = process.env.XENDIT_WEBHOOK_TOKEN?.trim() || '';
    if (!configuredToken) {
      res.status(503).json({ error: 'Xendit webhook belum dikonfigurasi.' });
      return;
    }

    const receivedToken = req.header('x-callback-token');
    if (!verifyXenditCallbackToken(receivedToken, configuredToken)) {
      res.status(401).json({ error: 'Callback token Xendit tidak valid.' });
      return;
    }

    const payload = req.body as { external_id?: string; status?: string };
    const orderId = String(payload?.external_id || '');
    const statusRaw = String(payload?.status || '').toUpperCase();
    const existing = ordersStore.get(orderId);
    if (existing) {
      const nextStatus =
        statusRaw === 'PAID' || statusRaw === 'SETTLED'
          ? 'lunas'
          : statusRaw === 'EXPIRED'
            ? 'gagal'
            : 'menunggu_pembayaran';
      existing.status = nextStatus;
      existing.updatedAt = new Date().toISOString();
      if (nextStatus === 'lunas' && existing.licenses.length === 0) {
        const quoteCheck = computeAuthoritativeOrderQuote(
          existing.productIds.map((productId) => ({ productId, quantity: 1 }))
        );
        if (quoteCheck.ok) {
          existing.licenses = quoteCheck.quote.items.map((item) => ({
            productId: item.productId,
            productTitle: item.title,
            code: generateLicenseCode(item.licensePrefix),
            downloadUrl: item.downloadableSlug ? buildDownloadUrl(item.downloadableSlug, orderId) : undefined,
          }));
        }
      }
      ordersStore.set(orderId, existing);
    }

    res.json({ received: true });
  });

  // Safe allowlisted printable worksheet download endpoint
  app.get('/api/downloads/worksheet/:slug', (req: Request, res: Response) => {
    const slug = String(req.params.slug || '');
    const tpl = WORKSHEET_TEMPLATES[slug];
    if (!tpl) {
      res.status(404).json({ error: 'Lembar kerja tidak ditemukan.' });
      return;
    }

    let orderRef: string | undefined;
    if (!tpl.isFree) {
      const token = typeof req.query.token === 'string' ? req.query.token : '';
      const verified = verifyDownloadToken(token, DOWNLOAD_SIGNING_SECRET);
      if (!verified.valid || verified.slug !== slug) {
        res.status(403).json({
          error: 'Akses unduhan memerlukan lisensi aktif dari pembayaran yang telah terverifikasi.',
        });
        return;
      }
      orderRef = verified.orderId;
    }

    const html = renderPrintableWorksheetHtml(slug, orderRef);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${slug}.html"`);
    res.send(html);
  });

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      plugins: [
        {
          name: 'disable-vite-client-ws',
          apply: 'serve',
          enforce: 'post',
          transform(code, id) {
            if (id.includes('vite/dist/client/client.mjs')) {
              return code.replace(
                /const transport = normalizeModuleRunnerTransport\(\(\(\) => \{[\s\S]*?\}\)\(\)\);/,
                'const transport = normalizeModuleRunnerTransport({ async connect() {}, async disconnect() {}, send() {} });'
              );
            }
          },
        },
      ],
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CALISTUNG server listening on http://localhost:${PORT}`);
  });
}

void startServer();
