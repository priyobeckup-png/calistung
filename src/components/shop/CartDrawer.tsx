import React, { useEffect, useState } from 'react';
import { X, Minus, Plus, Trash2, CheckCircle2, ShoppingBag, Download, Clock } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { formatRupiah } from '../../utils/format';
import { DemoNotice } from '../common/DemoNotice';
import { DEMO_COUPONS } from '../../constants/demoData';
import { fetchPaymentConfig, type GatewayChoice, type PaymentConfigStatus } from '../../services/paymentService';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    products,
    isCartOpen,
    setCartOpen,
    updateCartQuantity,
    removeFromCart,
    couponInput,
    setCouponInput,
    cartTotals,
    checkoutServerOrder,
    user,
  } = useApp();

  const [customerName, setCustomerName] = useState(user?.displayName || '');
  const [gateway, setGateway] = useState<GatewayChoice>('midtrans');
  const [paymentConfig, setPaymentConfig] = useState<PaymentConfigStatus | null>(null);
  const [nameError, setNameError] = useState('');
  const [checkoutError, setCheckoutError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    orderId: string;
    status: 'menunggu_pembayaran' | 'lunas' | 'gagal';
    mode: 'free' | 'preview' | 'live';
    totalAmount: number;
    notice?: string;
    redirectUrl?: string;
    downloads: Array<{ title: string; code: string; url?: string }>;
  } | null>(null);

  useEffect(() => {
    if (user?.displayName && !customerName) {
      setCustomerName(user.displayName);
    }
  }, [user?.displayName, customerName]);

  useEffect(() => {
    if (!isCartOpen) return;
    void fetchPaymentConfig().then(setPaymentConfig).catch(() => {});
  }, [isCartOpen]);

  if (!isCartOpen) return null;

  const isFreeCheckout = cartTotals.total === 0 && cart.length > 0;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setNameError('Masukkan nama orang tua atau pembeli terlebih dahulu.');
      return;
    }
    setNameError('');
    setCheckoutError('');
    setSubmitting(true);
    try {
      const outcome = await checkoutServerOrder({
        customerName: customerName.trim(),
        gateway,
      });
      if (!outcome.ok) {
        setCheckoutError(outcome.error);
        return;
      }
      setResult({
        orderId: outcome.order.id,
        status: outcome.order.status === 'demo_tersimpan' ? 'menunggu_pembayaran' : outcome.order.status,
        mode: outcome.order.mode || 'preview',
        totalAmount: outcome.order.totalAmount,
        notice: outcome.notice,
        redirectUrl: outcome.order.redirectUrl,
        downloads: outcome.licenses.map((l) => ({
          title: l.productTitle,
          code: l.code,
          url: l.downloadUrl,
        })),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setResult(null);
    setNameError('');
    setCheckoutError('');
    setCartOpen(false);
  };

  const gatewayReady =
    gateway === 'midtrans'
      ? Boolean(paymentConfig?.midtransConfigured)
      : Boolean(paymentConfig?.xenditConfigured);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0F172A]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang belanja"
    >
      <div className="flex-1" onClick={handleClose} aria-hidden="true" />
      <aside className="relative w-full max-w-md bg-[#FFFDF7] h-full flex flex-col shadow-2xl border-l border-[#E2E8F0]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#1D4ED8]" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[#1E293B]">Keranjang ({cartTotals.itemCount})</h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup keranjang"
            className="w-10 h-10 rounded-full inline-flex items-center justify-center hover:bg-[#F1F5F9] cursor-pointer"
          >
            <X className="w-5 h-5 text-[#334155]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <DemoNotice
            compact
            message="Total harga & kupon dihitung ulang di server. Produk gratis langsung aktif; produk berbayar menunggu verifikasi webhook Midtrans/Xendit."
          />

          {result ? (
            <div
              className={`rounded-2xl p-5 text-center space-y-3 border ${
                result.status === 'lunas'
                  ? 'bg-[#F0FDF4] border-[#86EFAC]'
                  : 'bg-[#EFF6FF] border-[#BFDBFE]'
              }`}
            >
              {result.status === 'lunas' ? (
                <CheckCircle2 className="w-10 h-10 text-[#15803D] mx-auto" aria-hidden="true" />
              ) : (
                <Clock className="w-10 h-10 text-[#1D4ED8] mx-auto" aria-hidden="true" />
              )}
              <h3 className="text-lg font-bold text-[#1E293B]">
                {result.status === 'lunas' ? 'Paket Gratis Aktif!' : 'Pesanan Tercatat di Server'}
              </h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                Nomor referensi <strong className="tabular-nums text-[#1E293B]">{result.orderId}</strong> · Total{' '}
                <strong className="tabular-nums text-[#1E293B]">{formatRupiah(result.totalAmount)}</strong>.
              </p>

              {result.notice && (
                <p className="text-xs text-[#92400E] bg-[#FEF9C3] border border-[#FDE047] rounded-xl p-3 text-left leading-relaxed">
                  {result.notice}
                </p>
              )}

              {result.redirectUrl && (
                <a
                  href={result.redirectUrl}
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center w-full min-h-[44px] px-5 rounded-full bg-[#1D4ED8] text-white text-sm font-bold hover:bg-[#1E40AF]"
                >
                  Lanjut ke Halaman Pembayaran
                </a>
              )}

              {result.downloads.length > 0 && (
                <div className="space-y-2 pt-2 text-left">
                  <p className="text-xs font-bold text-[#14532D]">Lisensi &amp; Unduhan Anda</p>
                  {result.downloads.map((d) => (
                    <div key={d.code} className="rounded-xl bg-white border border-[#BBF7D0] p-3 space-y-1.5">
                      <p className="text-xs font-bold text-[#1E293B]">{d.title}</p>
                      <p className="text-[11px] font-mono text-[#475569]">{d.code}</p>
                      {d.url && (
                        <a
                          href={d.url}
                          download
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8] hover:underline"
                        >
                          <Download className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Unduh Lembar Kerja Siap Cetak</span>
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={handleClose}
                className="min-h-[44px] px-6 rounded-full bg-[#1E293B] text-white text-sm font-bold hover:bg-[#0F172A] cursor-pointer"
              >
                Selesai
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="text-center py-12 space-y-2">
              <p className="text-base font-bold text-[#334155]">Keranjang masih kosong</p>
              <p className="text-sm text-[#64748B]">Pilih produk gratis, langganan, atau worksheet di halaman Toko.</p>
            </div>
          ) : (
            <>
              <ul className="space-y-3">
                {cart.map((item) => {
                  const product = products.find((p) => p.id === item.productId);
                  if (!product) return null;
                  return (
                    <li
                      key={item.productId}
                      className="flex gap-3 p-3.5 rounded-2xl bg-white border border-[#E2E8F0]"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm text-[#1E293B] truncate">{product.title}</p>
                        <p className="text-sm font-semibold text-[#1D4ED8] tabular-nums mt-0.5">
                          {formatRupiah(product.price)}
                        </p>
                        <div className="mt-2.5 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.productId, item.quantity - 1)}
                            aria-label={`Kurangi jumlah ${product.title}`}
                            className="w-8 h-8 rounded-full border border-[#CBD5E1] inline-flex items-center justify-center hover:bg-[#F8FAFC] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-sm font-bold tabular-nums w-6 text-center">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.productId, item.quantity + 1)}
                            aria-label={`Tambah jumlah ${product.title}`}
                            className="w-8 h-8 rounded-full border border-[#CBD5E1] inline-flex items-center justify-center hover:bg-[#F8FAFC] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.productId)}
                            aria-label={`Hapus ${product.title}`}
                            className="ml-auto w-8 h-8 rounded-full text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEF2F2] inline-flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Coupon box */}
              <div className="p-4 rounded-2xl bg-white border border-[#E2E8F0] space-y-2">
                <label htmlFor="cart-coupon" className="block text-xs font-bold text-[#334155]">
                  Kode Kupon
                </label>
                <input
                  id="cart-coupon"
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Contoh: KIKO10"
                  className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#CBD5E1] text-sm uppercase bg-[#FFFDF7]"
                />
                {cartTotals.couponError && (
                  <p className="text-xs font-semibold text-[#C2410C]">{cartTotals.couponError}</p>
                )}
                {cartTotals.appliedCoupon && (
                  <p className="text-xs font-semibold text-[#15803D]">
                    Kupon {cartTotals.appliedCoupon.code} aktif (-{cartTotals.appliedCoupon.discountPercent}%).
                  </p>
                )}
                <p className="text-[11px] text-[#64748B]">
                  Kupon tersedia: {DEMO_COUPONS.map((c) => c.code).join(', ')}
                </p>
              </div>
            </>
          )}
        </div>

        {!result && cart.length > 0 && (
          <form onSubmit={handleCheckout} className="p-5 border-t border-[#E2E8F0] bg-white space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#475569]">
                <span>Subtotal</span>
                <span className="tabular-nums font-semibold">{formatRupiah(cartTotals.subtotal)}</span>
              </div>
              {cartTotals.discountAmount > 0 && (
                <div className="flex justify-between text-[#15803D]">
                  <span>Diskon kupon</span>
                  <span className="tabular-nums font-semibold">- {formatRupiah(cartTotals.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-extrabold text-[#1E293B] pt-2 border-t border-[#F1F5F9]">
                <span>Total</span>
                <span className="tabular-nums">{formatRupiah(cartTotals.total)}</span>
              </div>
            </div>

            {!isFreeCheckout && (
              <div className="space-y-1.5">
                <span className="block text-xs font-bold text-[#334155]">Metode Pembayaran</span>
                <div className="grid grid-cols-2 gap-2">
                  {(['midtrans', 'xendit'] as GatewayChoice[]).map((gw) => (
                    <button
                      key={gw}
                      type="button"
                      onClick={() => setGateway(gw)}
                      className={`min-h-[40px] rounded-xl text-xs font-bold cursor-pointer capitalize border ${
                        gateway === gw
                          ? 'bg-[#EFF6FF] border-[#1D4ED8] text-[#1D4ED8]'
                          : 'bg-[#FFFDF7] border-[#CBD5E1] text-[#334155]'
                      }`}
                    >
                      {gw}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-[#64748B]">
                  {gatewayReady
                    ? `Gateway ${gateway} siap memproses transaksi.`
                    : `Kunci API ${gateway} belum diisi di server — pesanan disimpan berstatus Menunggu Pembayaran.`}
                </p>
              </div>
            )}

            <div>
              <label htmlFor="checkout-name" className="block text-xs font-bold text-[#334155] mb-1">
                Nama Orang Tua / Pembeli
              </label>
              <input
                id="checkout-name"
                type="text"
                maxLength={80}
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  if (nameError) setNameError('');
                }}
                placeholder="Nama lengkap Anda"
                className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#CBD5E1] text-sm bg-[#FFFDF7]"
              />
              {nameError && <p className="mt-1 text-xs font-semibold text-[#C2410C]">{nameError}</p>}
            </div>

            {checkoutError && (
              <p role="alert" className="text-xs font-semibold text-[#C2410C]">
                {checkoutError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[46px] rounded-full bg-[#1D4ED8] text-white text-sm font-bold hover:bg-[#1E40AF] transition-colors cursor-pointer disabled:opacity-60"
            >
              {submitting
                ? 'Memproses di Server...'
                : isFreeCheckout
                  ? 'Aktifkan & Ambil Paket Gratis'
                  : 'Buat Pesanan Pembayaran'}
            </button>
          </form>
        )}
      </aside>
    </div>
  );
};
