import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, Play, BookOpen, Pencil, Calculator, ShieldCheck, Repeat, Volume2, Star } from 'lucide-react';
import { BRAND_ASSETS } from '../../constants/assets';
import { HOME_FAQS } from '../../constants/demoData';
import { useApp } from '../../contexts/AppContext';
import { ImageWithFallback } from '../../components/common/ImageWithFallback';
import { SectionHeading } from '../../components/common/SectionHeading';
import { ProductCard } from '../../components/shop/ProductCard';
import { Mascot } from '../../components/mascot/Mascot';
import { QuickGamePlayer, type QuickGameKey } from '../../components/games/QuickGames';
import { CountableIcon } from '../../components/learning/CountableIcon';

const MODULE_CARDS = [
  {
    to: '/membaca',
    title: 'Membaca',
    tag: 'Huruf · Suku Kata',
    image: BRAND_ASSETS.moduleMembaca,
    alt: 'Kiko belajar membaca dengan buku bergambar',
    cardClass: 'bg-[#EFF6FF] border-[#60A5FA] border-b-[#1D4ED8]',
    lipClass: 'bg-[#2563EB]',
    textColor: 'text-[#1D4ED8]',
  },
  {
    to: '/menulis',
    title: 'Menulis',
    tag: 'Garis · Tebalkan',
    image: BRAND_ASSETS.moduleMenulis,
    alt: 'Kiko menggambar pola garis lengkung dengan krayon',
    cardClass: 'bg-[#FFF7ED] border-[#FB923C] border-b-[#C2410C]',
    lipClass: 'bg-[#EA580C]',
    textColor: 'text-[#C2410C]',
  },
  {
    to: '/berhitung',
    title: 'Berhitung',
    tag: 'Angka · Tambah',
    image: BRAND_ASSETS.moduleBerhitung,
    alt: 'Kiko menghitung buah apel dan sempoa',
    cardClass: 'bg-[#F0FDF4] border-[#4ADE80] border-b-[#15803D]',
    lipClass: 'bg-[#16A34A]',
    textColor: 'text-[#15803D]',
  },
];

const BENEFITS = [
  {
    icon: Repeat,
    title: 'Belajar Bertahap',
    description: 'Boleh mengulang santai sesuai kemampuan anak.',
    bg: 'bg-[#EFF6FF] border-[#93C5FD]',
    iconColor: 'text-[#1D4ED8]',
  },
  {
    icon: Volume2,
    title: 'Audio Indonesia',
    description: 'Suara huruf dan kata ramah telinga si kecil.',
    bg: 'bg-[#FEF9C3] border-[#FACC15]',
    iconColor: 'text-[#A16207]',
  },
  {
    icon: ShieldCheck,
    title: 'Kendali Orang Tua',
    description: 'Profil aman dan progres terpantau jelas.',
    bg: 'bg-[#F0FDF4] border-[#86EFAC]',
    iconColor: 'text-[#15803D]',
  },
];

const PREVIEW_STAGE_BG: Record<QuickGameKey, string> = {
  'tebak-huruf': BRAND_ASSETS.bgSky,
  'cocokkan-gambar': BRAND_ASSETS.bgSky,
  'susun-suku-kata': BRAND_ASSETS.bgSky,
  'susun-kata': BRAND_ASSETS.bgSky,
  'tebak-suara': BRAND_ASSETS.bgSky,
  'tebalkan-huruf': BRAND_ASSETS.bgMeadow,
  'sambungkan-titik': BRAND_ASSETS.bgMeadow,
  'puzzle-angka': BRAND_ASSETS.bgMeadow,
  'hitung-benda': BRAND_ASSETS.bgUnderwater,
  'penjumlahan-visual': BRAND_ASSETS.bgUnderwater,
  'pengurangan-visual': BRAND_ASSETS.bgUnderwater,
  'urutkan-angka': BRAND_ASSETS.bgUnderwater,
};

export const HomePage: React.FC = () => {
  const { products } = useApp();
  const [previewGame, setPreviewGame] = useState<QuickGameKey>('tebak-huruf');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const featuredProducts = products.filter((p) => p.isPublished && p.isFeatured).slice(0, 3);

  return (
    <div className="w-full">
      {/* Layered Playful Hero Stage */}
      <section className="relative overflow-hidden border-b-4 border-[#BFDBFE]">
        <img
          src={BRAND_ASSETS.bgSky}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-55 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#FFFDF7]/65 via-[#FFFDF7]/45 to-[#FFFDF7]/90 pointer-events-none"
        />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-14 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/95 border-2 border-[#60A5FA] text-sm font-extrabold text-[#1D4ED8] shadow-sm">
                <Star className="w-4 h-4 fill-[#FACC15] text-[#CA8A04]" aria-hidden="true" />
                Edukasi Anak Usia 3–7 Tahun
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold text-[#1E293B] tracking-tight leading-[1.1]">
                Belajar Seru,{' '}
                <span className="text-[#1D4ED8]">Tumbuh Pintar!</span>
              </h1>
              <p className="text-base sm:text-lg font-semibold text-[#334155] leading-relaxed max-w-lg mx-auto lg:mx-0">
                Membaca, menulis, dan berhitung bersama Kiko lewat gambar cerah, suara ramah, dan game seru.
              </p>
              <div className="flex flex-col sm:flex-row sm:flex-wrap justify-center lg:justify-start items-stretch sm:items-center gap-3.5 pt-1">
                <Link
                  to="/belajar"
                  className="toy-btn toy-btn-blue inline-flex items-center justify-center gap-2 min-h-[54px] px-8 rounded-full text-base font-extrabold whitespace-nowrap"
                >
                  <Play className="w-5 h-5 fill-current" aria-hidden="true" />
                  <span>Mulai Belajar</span>
                </Link>
                <Link
                  to="/toko"
                  className="toy-btn toy-btn-white inline-flex items-center justify-center min-h-[54px] px-7 rounded-full text-base font-extrabold whitespace-nowrap"
                >
                  Toko Digital
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 relative">
              {/* Floating tactile toy props around hero frame */}
              <div
                aria-hidden="true"
                className="hidden sm:flex float-soft absolute -top-4 -left-4 z-10 w-14 h-14 rounded-2xl bg-[#FACC15] border-2 border-[#CA8A04] border-b-[5px] items-center justify-center text-2xl font-extrabold text-[#422006] shadow-md -rotate-6"
              >
                A
              </div>
              <div
                aria-hidden="true"
                className="hidden sm:flex float-soft-alt absolute -bottom-4 left-6 z-10 w-14 h-14 rounded-2xl bg-[#4ADE80] border-2 border-[#15803D] border-b-[5px] items-center justify-center text-2xl font-extrabold text-white shadow-md rotate-6"
              >
                1
              </div>
              <div
                aria-hidden="true"
                className="hidden sm:flex float-soft absolute top-6 -right-4 z-10 w-14 h-14 rounded-2xl bg-[#FB923C] border-2 border-[#C2410C] border-b-[5px] items-center justify-center text-2xl font-extrabold text-white shadow-md rotate-12"
              >
                B
              </div>
              <div
                aria-hidden="true"
                className="hidden sm:flex float-soft-alt absolute -bottom-3 -right-3 z-10 w-14 h-14 rounded-full bg-white border-2 border-[#C4B5FD] border-b-[5px] items-center justify-center shadow-md"
              >
                <CountableIcon kind="bintang" size={34} />
              </div>

              <div className="toy-card border-white border-b-[#93C5FD] overflow-hidden bg-[#FAF6EB] aspect-[4/3] shadow-xl">
                <ImageWithFallback
                  src={BRAND_ASSETS.heroKiko}
                  alt="Kiko si burung hantu belajar membaca buku bersama balok kayu dan pensil"
                  fallbackTitle="Kiko — Maskot CALISTUNG"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Compact Tactile Benefits Strip */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 -mt-6 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {BENEFITS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className={`toy-card ${item.bg} p-4 sm:p-5 flex items-center gap-4`}
              >
                <div className="w-12 h-12 rounded-2xl bg-white border-2 border-white shadow-sm flex items-center justify-center shrink-0">
                  <Icon className={`w-6 h-6 ${item.iconColor}`} aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-[#1E293B]">{item.title}</h2>
                  <p className="text-xs sm:text-sm font-semibold text-[#475569]">{item.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Three Tactile 3D Toy Module Cards */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16">
        <SectionHeading
          align="center"
          kicker="Pilih Duniamu"
          title="3 Modul Belajar Utama"
        />

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {MODULE_CARDS.map((card) => (
            <Link
              key={card.to}
              to={card.to}
              className={`group toy-card ${card.cardClass} flex flex-col overflow-hidden transition-transform duration-150 hover:-translate-y-1.5`}
            >
              <div className="p-3 pb-0">
                <div className="aspect-[4/3] w-full rounded-[1.25rem] overflow-hidden bg-white border-2 border-white shadow-inner">
                  <ImageWithFallback
                    src={card.image}
                    alt={card.alt}
                    fallbackTitle={card.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
              </div>
              <div className="p-5 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-2xl font-extrabold text-[#1E293B]">{card.title}</h3>
                  <p className={`text-sm font-bold ${card.textColor}`}>{card.tag}</p>
                </div>
                <span
                  aria-hidden="true"
                  className={`w-12 h-12 rounded-full ${card.lipClass} text-white border-2 border-white shadow-md flex items-center justify-center shrink-0 transition-transform group-hover:scale-110`}
                >
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Scenic Interactive Game Preview */}
      <section className="relative overflow-hidden border-y-4 border-[#BFDBFE] py-16">
        <img
          src={PREVIEW_STAGE_BG[previewGame]}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-50 pointer-events-none transition-opacity duration-300"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#FFFDF7]/50 backdrop-blur-[1px] pointer-events-none"
        />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-5 text-center lg:text-left">
              <SectionHeading
                kicker="Coba Langsung"
                title="Main Sambil Belajar"
              />
              <div className="flex flex-wrap justify-center lg:justify-start gap-2.5" role="tablist" aria-label="Pilih pratinjau permainan">
                <button
                  type="button"
                  role="tab"
                  aria-selected={previewGame === 'tebak-huruf'}
                  onClick={() => setPreviewGame('tebak-huruf')}
                  className={`toy-btn min-h-[46px] px-5 rounded-full text-sm font-extrabold cursor-pointer ${
                    previewGame === 'tebak-huruf' ? 'toy-btn-blue' : 'toy-btn-white'
                  }`}
                >
                  Tebak Huruf
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={previewGame === 'hitung-benda'}
                  onClick={() => setPreviewGame('hitung-benda')}
                  className={`toy-btn min-h-[46px] px-5 rounded-full text-sm font-extrabold cursor-pointer ${
                    previewGame === 'hitung-benda' ? 'toy-btn-green' : 'toy-btn-white'
                  }`}
                >
                  Hitung Benda
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={previewGame === 'susun-suku-kata'}
                  onClick={() => setPreviewGame('susun-suku-kata')}
                  className={`toy-btn min-h-[46px] px-5 rounded-full text-sm font-extrabold cursor-pointer ${
                    previewGame === 'susun-suku-kata' ? 'toy-btn-orange' : 'toy-btn-white'
                  }`}
                >
                  Suku Kata
                </button>
              </div>
              <Link
                to="/game"
                className="toy-btn toy-btn-yellow inline-flex items-center gap-2 min-h-[46px] px-6 rounded-full text-sm font-extrabold"
              >
                <span>Semua 12 Game</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="lg:col-span-7 toy-card bg-white/95 border-[#93C5FD] border-b-[#2563EB] p-6 sm:p-8 shadow-xl">
              <QuickGamePlayer
                key={previewGame}
                gameKey={previewGame}
                title={
                  previewGame === 'tebak-huruf'
                    ? 'Tebak Huruf'
                    : previewGame === 'hitung-benda'
                      ? 'Hitung Benda'
                      : 'Susun Suku Kata'
                }
              />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Digital Store Products */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <SectionHeading
            kicker="Produk Digital"
            title="Paket Belajar & Worksheet"
          />
          <Link
            to="/toko"
            className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0"
          >
            <span>Lihat semua produk</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="border-t border-[#E2E8F0] bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-16">
          <SectionHeading
            align="center"
            kicker="Tanya Jawab"
            title="Untuk Orang Tua & Guru"
          />

          <div className="mt-10 divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
            {HOME_FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={faq.question}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="text-base font-extrabold text-[#1E293B]">{faq.question}</span>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 text-[#64748B] transition-transform duration-150 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-5 text-sm sm:text-base text-[#475569] leading-relaxed pr-8">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom Cheerful CTA */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-14 pb-8">
        <div className="relative overflow-hidden toy-card border-[#60A5FA] border-b-[#1D4ED8] bg-[#EFF6FF] p-8 sm:p-12">
          <img
            src={BRAND_ASSETS.bgPlayroom}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none"
          />
          <div className="relative flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="space-y-4 text-center md:text-left max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1E293B]">
                Ayo Belajar Bareng Kiko!
              </h2>
              <div className="flex flex-wrap justify-center md:justify-start gap-3">
                <Link
                  to="/belajar"
                  className="toy-btn toy-btn-blue inline-flex items-center justify-center gap-2 min-h-[50px] px-7 rounded-full text-sm font-extrabold"
                >
                  <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                  <span>Buka Ruang Anak</span>
                </Link>
                <Link
                  to="/daftar"
                  className="toy-btn toy-btn-white inline-flex items-center justify-center min-h-[50px] px-6 rounded-full text-sm font-extrabold"
                >
                  Daftar Orang Tua
                </Link>
              </div>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <div className="hidden sm:flex flex-col gap-2 text-xs font-extrabold text-[#334155]">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 border border-[#93C5FD]">
                  <BookOpen className="w-4 h-4 text-[#1D4ED8]" /> Membaca
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 border border-[#FDBA74]">
                  <Pencil className="w-4 h-4 text-[#C2410C]" /> Menulis
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 border border-[#86EFAC]">
                  <Calculator className="w-4 h-4 text-[#15803D]" /> Berhitung
                </span>
              </div>
              <Mascot mood="wave" size="lg" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
