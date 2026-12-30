import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Sparkles } from 'lucide-react';
import type { DigitalProduct } from '../../types';
import { calculateDiscountPercent, formatRupiah } from '../../utils/format';
import { ImageWithFallback } from '../common/ImageWithFallback';
import { useApp } from '../../contexts/AppContext';

const CATEGORY_LABELS: Record<DigitalProduct['category'], string> = {
  gratis: 'Gratis',
  aplikasi: 'Aplikasi',
  worksheet: 'Worksheet PDF',
  bundling: 'Bundling',
  guru: 'Paket Guru',
};

const ACCENT_STYLES: Record<
  DigitalProduct['accentColor'],
  { card: string; badge: string; btn: string }
> = {
  green: {
    card: 'bg-[#F0FDF4] border-[#4ADE80] border-b-[#15803D]',
    badge: 'bg-[#15803D] text-white',
    btn: 'toy-btn-green',
  },
  blue: {
    card: 'bg-[#EFF6FF] border-[#60A5FA] border-b-[#1D4ED8]',
    badge: 'bg-[#2563EB] text-white',
    btn: 'toy-btn-blue',
  },
  violet: {
    card: 'bg-[#F5F3FF] border-[#A78BFA] border-b-[#6D28D9]',
    badge: 'bg-[#7C3AED] text-white',
    btn: 'toy-btn-violet',
  },
  orange: {
    card: 'bg-[#FFF7ED] border-[#FB923C] border-b-[#C2410C]',
    badge: 'bg-[#C2410C] text-white',
    btn: 'toy-btn-orange',
  },
  yellow: {
    card: 'bg-[#FEF9C3] border-[#FACC15] border-b-[#CA8A04]',
    badge: 'bg-[#FACC15] text-[#422006] border border-[#CA8A04]/40',
    btn: 'toy-btn-yellow',
  },
};

interface ProductCardProps {
  product: DigitalProduct;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useApp();
  const discountPercent = calculateDiscountPercent(product.price, product.originalPrice);
  const accent = ACCENT_STYLES[product.accentColor] || ACCENT_STYLES.blue;

  return (
    <article
      className={`group toy-card ${accent.card} flex flex-col overflow-hidden transition-transform duration-150 hover:-translate-y-1`}
    >
      <Link to={`/toko/${product.slug}`} className="block p-2 pb-0 lg:p-3 lg:pb-0">
        <div className="relative aspect-[4/3] w-full rounded-xl lg:rounded-[1.25rem] overflow-hidden bg-white border-2 border-white shadow-inner">
          <ImageWithFallback
            src={product.imageUrl}
            alt={product.title}
            fallbackTitle={product.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <span
            className={`absolute top-1.5 left-1.5 lg:top-2.5 lg:left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] lg:text-[11px] font-extrabold shadow-sm ${accent.badge}`}
          >
            {product.isFeatured && <Sparkles className="w-2.5 h-2.5 lg:w-3 lg:h-3" aria-hidden="true" />}
            {CATEGORY_LABELS[product.category]}
          </span>
          {discountPercent > 0 && (
            <span className="absolute top-1.5 right-1.5 lg:top-2.5 lg:right-2.5 px-2 py-0.5 rounded-full bg-white/95 border border-[#FB923C] text-[10px] lg:text-[11px] font-extrabold text-[#C2410C] shadow-sm tabular-nums">
              -{discountPercent}%
            </span>
          )}
        </div>
      </Link>

      <div className="flex-1 flex flex-col p-2.5 sm:p-3.5 lg:p-5">
        <p className="text-[10px] lg:text-[11px] font-extrabold text-[#475569] mb-0.5 lg:mb-1">
          Usia {product.ageRange}
        </p>

        <h3 className="text-sm sm:text-base lg:text-lg font-extrabold text-[#1E293B] leading-snug line-clamp-2">
          <Link to={`/toko/${product.slug}`} className="hover:text-[#1D4ED8] transition-colors">
            {product.title}
          </Link>
        </h3>

        <p className="mt-1 text-[11px] sm:text-xs lg:text-sm font-semibold text-[#475569] leading-snug lg:leading-relaxed line-clamp-2 flex-1">
          {product.shortDescription}
        </p>

        <div className="mt-2.5 pt-2.5 lg:mt-4 lg:pt-3.5 border-t-2 border-white/75 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 lg:gap-3">
          <div className="min-w-0">
            <p className="text-sm sm:text-base lg:text-xl font-extrabold text-[#1E293B] tabular-nums leading-none">
              {formatRupiah(product.price)}
            </p>
            {product.originalPrice && discountPercent > 0 && (
              <p className="mt-0.5 lg:mt-1 text-[10px] lg:text-[11px] font-bold text-[#64748B] tabular-nums line-through">
                {formatRupiah(product.originalPrice)}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => addToCart(product.id)}
            aria-label={`Tambah ${product.title} ke keranjang`}
            className={`toy-btn ${accent.btn} inline-flex items-center justify-center gap-1 lg:gap-1.5 min-h-[36px] lg:min-h-[44px] px-3 lg:px-4 rounded-full text-[11px] lg:text-sm font-extrabold cursor-pointer whitespace-nowrap shrink-0`}
          >
            <ShoppingBag className="w-3.5 h-3.5 lg:w-4 lg:h-4 shrink-0" aria-hidden="true" />
            <span>{product.price === 0 ? 'Ambil' : 'Pilih'}</span>
          </button>
        </div>
      </div>
    </article>
  );
};
