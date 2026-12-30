import React, { useMemo, useState } from 'react';
import { Search, ShoppingBag, Sparkles } from 'lucide-react';
import { BRAND_ASSETS } from '../../constants/assets';
import { useApp } from '../../contexts/AppContext';
import type { ProductCategory } from '../../types';
import { ProductCard } from '../../components/shop/ProductCard';
import { Mascot } from '../../components/mascot/Mascot';

type FilterCategory = 'all' | ProductCategory;

const CATEGORIES: { key: FilterCategory; label: string; activeClass: string }[] = [
  { key: 'all', label: 'Semua', activeClass: 'toy-btn-blue' },
  { key: 'gratis', label: 'Gratis', activeClass: 'toy-btn-green' },
  { key: 'aplikasi', label: 'Aplikasi', activeClass: 'toy-btn-violet' },
  { key: 'worksheet', label: 'Worksheet', activeClass: 'toy-btn-yellow' },
  { key: 'bundling', label: 'Bundling', activeClass: 'toy-btn-orange' },
  { key: 'guru', label: 'Guru', activeClass: 'toy-btn-blue' },
];

export const TokoPage: React.FC = () => {
  const { products, cartTotals, setCartOpen } = useApp();
  const [category, setCategory] = useState<FilterCategory>('all');
  const [query, setQuery] = useState('');

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (!p.isPublished) return false;
      if (category !== 'all' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, category, query]);

  return (
    <div className="mx-auto max-w-6xl px-3.5 sm:px-5 lg:px-8 py-4 sm:py-5 lg:py-8 space-y-4 lg:space-y-6">
      {/* Playful Store Banner */}
      <section className="relative overflow-hidden toy-card border-[#FACC15] border-b-[#CA8A04] bg-[#FEF9C3] px-4 py-3 sm:p-5 lg:p-7">
        <img
          src={BRAND_ASSETS.bgPlayroom}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-50 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-white/70 via-white/35 to-transparent pointer-events-none"
        />
        <div className="relative flex flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-left">
            <Mascot mood="happy" size="md" className="hidden sm:block float-soft" />
            <div className="space-y-0.5 lg:space-y-1.5">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 lg:px-3.5 lg:py-1 rounded-full bg-white/95 border border-[#FACC15] text-[10px] lg:text-xs font-extrabold text-[#A16207]">
                <Sparkles className="w-3 h-3 lg:w-3.5 lg:h-3.5" aria-hidden="true" />
                Paket &amp; Worksheet
              </span>
              <h1 className="text-xl sm:text-2xl lg:text-4xl font-extrabold text-[#1E293B] drop-shadow-[0_2px_0_rgba(255,255,255,0.95)] leading-tight">
                Toko Digital
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="toy-btn toy-btn-blue inline-flex items-center justify-center gap-1.5 min-h-[38px] lg:min-h-[48px] px-3.5 lg:px-6 rounded-full text-xs lg:text-sm font-extrabold cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
          >
            <ShoppingBag className="w-3.5 h-3.5 lg:w-4 lg:h-4" aria-hidden="true" />
            <span>Keranjang ({cartTotals.itemCount})</span>
          </button>
        </div>
      </section>

      {/* Search & Category Filter */}
      <div className="flex flex-col lg:flex-row gap-3 lg:gap-4 lg:items-center justify-between">
        <div className="flex flex-wrap gap-1.5 lg:gap-2" role="group" aria-label="Filter kategori produk">
          {CATEGORIES.map((cat) => {
            const active = category === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setCategory(cat.key)}
                className={`toy-btn min-h-[36px] lg:min-h-[44px] px-3 lg:px-4 rounded-full text-xs lg:text-sm font-extrabold cursor-pointer ${
                  active ? cat.activeClass : 'toy-btn-white'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="w-4 h-4 text-[#64748B] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="shop-search" className="sr-only">
            Cari produk digital
          </label>
          <input
            id="shop-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari worksheet atau paket..."
            className="w-full min-h-[44px] pl-10 pr-4 rounded-full border-2 border-[#CBD5E1] border-b-[4px] bg-white text-sm font-semibold focus:border-[#60A5FA]"
          />
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="toy-card bg-white border-[#CBD5E1] border-b-[#94A3B8] p-12 text-center space-y-2">
          <p className="text-lg font-extrabold text-[#1E293B]">Produk tidak ditemukan</p>
          <p className="text-sm font-semibold text-[#64748B]">Coba ubah kata kunci atau pilih kategori Semua.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-4 lg:gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      <p className="text-center text-xs font-semibold text-[#64748B] pt-2">
        Total pesanan &amp; kupon diverifikasi server (Midtrans/Xendit ready). Paket gratis langsung aktif.
      </p>
    </div>
  );
};
