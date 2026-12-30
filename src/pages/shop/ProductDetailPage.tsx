import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, ShoppingBag } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { calculateDiscountPercent, formatRupiah } from '../../utils/format';
import { ImageWithFallback } from '../../components/common/ImageWithFallback';
import { DemoNotice } from '../../components/common/DemoNotice';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams();
  const { products, addToCart } = useApp();
  const product = products.find((p) => p.slug === slug);

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-[#1E293B]">Produk tidak ditemukan</h1>
        <p className="text-sm text-[#475569]">Produk mungkin sudah diperbarui atau tautan tidak sesuai.</p>
        <Link
          to="/toko"
          className="toy-btn toy-btn-blue inline-flex items-center gap-2 min-h-[46px] px-6 rounded-full text-sm font-extrabold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Toko</span>
        </Link>
      </div>
    );
  }

  const discount = calculateDiscountPercent(product.price, product.originalPrice);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      <Link
        to="/toko"
        className="toy-btn toy-btn-white inline-flex items-center gap-2 min-h-[42px] px-4 rounded-full text-sm font-extrabold"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Kembali ke Toko</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Framed Preview */}
        <div className="lg:col-span-6 space-y-4">
          <div className="toy-card bg-white border-[#93C5FD] border-b-[#2563EB] p-3">
            <div className="rounded-[1.25rem] overflow-hidden bg-[#FAF6EB] aspect-[4/3]">
              <ImageWithFallback
                src={product.imageUrl}
                alt={product.title}
                fallbackTitle={product.title}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <DemoNotice
            compact
            message="Total pesanan dan kupon diverifikasi server-side. Lisensi produk berbayar aktif setelah konfirmasi webhook pembayaran."
          />
        </div>

        {/* Right: Contiguous Tactile Purchase Module */}
        <div className="lg:col-span-6 toy-card bg-white border-[#CBD5E1] border-b-[#94A3B8] p-6 sm:p-8 space-y-6">
          <div>
            <span className="inline-flex px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#93C5FD] text-xs font-extrabold text-[#1D4ED8] mb-2">
              {product.accessType === 'free' ? 'Akses Gratis' : 'Produk Premium'} · {product.ageRange}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E293B]">
              {product.title}
            </h1>
            <p className="mt-2.5 text-sm sm:text-base font-semibold text-[#475569] leading-relaxed">
              {product.description}
            </p>
          </div>

          <div className="py-4 border-y-2 border-[#F1F5F9]">
            <p className="text-3xl font-extrabold text-[#1E293B] tabular-nums">
              {formatRupiah(product.price)}
            </p>
            {product.originalPrice && discount > 0 && (
              <p className="mt-1 text-sm text-[#64748B] tabular-nums">
                <span className="line-through mr-2">{formatRupiah(product.originalPrice)}</span>
                <span className="font-extrabold text-[#C2410C]">Hemat {discount}%</span>
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => addToCart(product.id)}
            className="toy-btn toy-btn-blue w-full inline-flex items-center justify-center gap-2 min-h-[54px] rounded-full text-base font-extrabold cursor-pointer"
          >
            <ShoppingBag className="w-5 h-5" aria-hidden="true" />
            <span>{product.price === 0 ? 'Ambil Paket Gratis' : 'Tambah ke Keranjang'}</span>
          </button>

          <div className="space-y-3">
            <h2 className="text-sm font-extrabold text-[#1E293B]">Isi Paket</h2>
            <ul className="space-y-2.5">
              {product.includedItems.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm font-semibold text-[#475569]">
                  <span className="w-5 h-5 rounded-full bg-[#DCFCE7] text-[#15803D] inline-flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
