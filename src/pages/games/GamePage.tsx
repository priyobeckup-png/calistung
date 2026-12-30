import React, { useState } from 'react';
import { X, Play, Lock, Clock, Star } from 'lucide-react';
import { BRAND_ASSETS } from '../../constants/assets';
import { DEMO_GAMES } from '../../constants/demoData';
import type { EducationalGame, ModuleType } from '../../types';
import { getModuleMeta, useApp } from '../../contexts/AppContext';
import { AudioControlBar } from '../../components/audio/AudioControlBar';
import { QuickGamePlayer } from '../../components/games/QuickGames';
import { Mascot } from '../../components/mascot/Mascot';
import { CountableIcon, type CountableKind } from '../../components/learning/CountableIcon';

type FilterModule = 'all' | ModuleType;

const GAME_THEME: Record<
  EducationalGame['previewKey'],
  { bg: string; cardBg: string; border: string; badge: string; icon: CountableKind; glyph?: string }
> = {
  'tebak-huruf': {
    bg: BRAND_ASSETS.bgSky,
    cardBg: 'from-[#EFF6FF] to-[#DBEAFE]',
    border: 'border-[#60A5FA] border-b-[#1D4ED8]',
    badge: 'bg-[#1D4ED8] text-white',
    icon: 'apel',
    glyph: 'A',
  },
  'cocokkan-gambar': {
    bg: BRAND_ASSETS.bgSky,
    cardBg: 'from-[#E0F2FE] to-[#BAE6FD]',
    border: 'border-[#38BDF8] border-b-[#0284C7]',
    badge: 'bg-[#0284C7] text-white',
    icon: 'ikan',
    glyph: 'I',
  },
  'susun-suku-kata': {
    bg: BRAND_ASSETS.bgSky,
    cardBg: 'from-[#F5F3FF] to-[#EDE9FE]',
    border: 'border-[#A78BFA] border-b-[#6D28D9]',
    badge: 'bg-[#6D28D9] text-white',
    icon: 'bola',
    glyph: 'BO',
  },
  'susun-kata': {
    bg: BRAND_ASSETS.bgSky,
    cardBg: 'from-[#FDF2F8] to-[#FCE7F3]',
    border: 'border-[#F472B6] border-b-[#BE185D]',
    badge: 'bg-[#BE185D] text-white',
    icon: 'mata',
  },
  'tebak-suara': {
    bg: BRAND_ASSETS.bgSky,
    cardBg: 'from-[#EEF2FF] to-[#E0E7FF]',
    border: 'border-[#818CF8] border-b-[#4338CA]',
    badge: 'bg-[#4338CA] text-white',
    icon: 'bebek',
  },
  'tebalkan-huruf': {
    bg: BRAND_ASSETS.bgMeadow,
    cardBg: 'from-[#FFF7ED] to-[#FFEDD5]',
    border: 'border-[#FB923C] border-b-[#C2410C]',
    badge: 'bg-[#C2410C] text-white',
    icon: 'bunga',
    glyph: 'A',
  },
  'sambungkan-titik': {
    bg: BRAND_ASSETS.bgMeadow,
    cardBg: 'from-[#FEF9C3] to-[#FEF08A]',
    border: 'border-[#FACC15] border-b-[#CA8A04]',
    badge: 'bg-[#CA8A04] text-white',
    icon: 'bintang',
  },
  'puzzle-angka': {
    bg: BRAND_ASSETS.bgMeadow,
    cardBg: 'from-[#ECFDF5] to-[#D1FAE5]',
    border: 'border-[#34D399] border-b-[#059669]',
    badge: 'bg-[#059669] text-white',
    icon: 'wortel',
    glyph: '4',
  },
  'hitung-benda': {
    bg: BRAND_ASSETS.bgUnderwater,
    cardBg: 'from-[#F0FDF4] to-[#DCFCE7]',
    border: 'border-[#4ADE80] border-b-[#15803D]',
    badge: 'bg-[#15803D] text-white',
    icon: 'kepiting',
    glyph: '3',
  },
  'penjumlahan-visual': {
    bg: BRAND_ASSETS.bgUnderwater,
    cardBg: 'from-[#E0F2FE] to-[#DCFCE7]',
    border: 'border-[#22C55E] border-b-[#15803D]',
    badge: 'bg-[#16A34A] text-white',
    icon: 'jeruk',
    glyph: '+',
  },
  'pengurangan-visual': {
    bg: BRAND_ASSETS.bgUnderwater,
    cardBg: 'from-[#FFF7ED] to-[#FEF3C7]',
    border: 'border-[#FB923C] border-b-[#C2410C]',
    badge: 'bg-[#EA580C] text-white',
    icon: 'kue',
    glyph: '−',
  },
  'urutkan-angka': {
    bg: BRAND_ASSETS.bgUnderwater,
    cardBg: 'from-[#ECFEFF] to-[#CFFAFE]',
    border: 'border-[#22D3EE] border-b-[#0891B2]',
    badge: 'bg-[#0891B2] text-white',
    icon: 'balon',
    glyph: '123',
  },
};

export const GamePage: React.FC = () => {
  const { activeChild, gamesCompletedByChild, recordGameCompleted } = useApp();
  const [moduleFilter, setModuleFilter] = useState<FilterModule>('all');
  const [activeGame, setActiveGame] = useState<EducationalGame | null>(null);

  const filtered = DEMO_GAMES.filter((g) => moduleFilter === 'all' || g.moduleType === moduleFilter);
  const completedCount = gamesCompletedByChild[activeChild.id] || 0;

  return (
    <div className="mx-auto max-w-6xl px-3.5 sm:px-5 lg:px-8 py-4 sm:py-5 lg:py-8 space-y-4 lg:space-y-6">
      {/* Playful Arcade Banner */}
      <section className="relative overflow-hidden toy-card border-[#A78BFA] border-b-[#6D28D9] bg-[#F5F3FF] px-4 py-3 sm:p-5 lg:p-7">
        <img
          src={BRAND_ASSETS.bgMeadow}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-55 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-white/65 via-white/30 to-transparent pointer-events-none"
        />
        <div className="relative flex flex-row items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 lg:px-3.5 lg:py-1 rounded-full bg-white/95 border border-[#C4B5FD] text-[10px] sm:text-[11px] lg:text-xs font-extrabold text-[#6D28D9] tabular-nums">
              <Star className="w-3 h-3 lg:w-3.5 lg:h-3.5 fill-[#FACC15] text-[#CA8A04]" aria-hidden="true" />
              {completedCount} Selesai · {activeChild.displayName}
            </span>
            <h1 className="text-xl sm:text-2xl lg:text-4xl font-extrabold text-[#1E293B] drop-shadow-[0_2px_0_rgba(255,255,255,0.95)] leading-tight">
              12 Game Seru
            </h1>
          </div>
          <Mascot mood="celebrate" size="md" className="float-soft" />
        </div>
      </section>

      <AudioControlBar />

      {/* Tactile Filter Buttons */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter permainan berdasarkan modul">
        {[
          { key: 'all', label: 'Semua (12)', activeClass: 'toy-btn-violet' },
          { key: 'membaca', label: 'Membaca', activeClass: 'toy-btn-blue' },
          { key: 'menulis', label: 'Menulis', activeClass: 'toy-btn-orange' },
          { key: 'berhitung', label: 'Berhitung', activeClass: 'toy-btn-green' },
        ].map((tab) => {
          const active = moduleFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setModuleFilter(tab.key as FilterModule)}
              className={`toy-btn min-h-[38px] lg:min-h-[46px] px-3.5 lg:px-5 rounded-full text-xs lg:text-sm font-extrabold cursor-pointer ${
                active ? tab.activeClass : 'toy-btn-white'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Compact 2-col Mobile / 3-col Tablet & Desktop 3D Toy Game Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3.5 lg:gap-5">
        {filtered.map((game) => {
          const meta = getModuleMeta(game.moduleType);
          const theme = GAME_THEME[game.previewKey];
          return (
            <article
              key={game.id}
              onClick={() => setActiveGame(game)}
              className={`group toy-card ${theme.border} bg-gradient-to-b ${theme.cardBg} p-2 lg:p-3 flex flex-col gap-2 lg:gap-3 cursor-pointer transition-transform duration-150 hover:-translate-y-1`}
            >
              {/* Illustrated Mini Scenic Preview */}
              <div className="relative aspect-[16/10] w-full rounded-xl lg:rounded-[1.25rem] overflow-hidden border-2 border-white shadow-inner flex items-center justify-center">
                <img
                  src={theme.bg}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover opacity-80 transition-transform duration-300 group-hover:scale-105"
                />
                <div className="relative flex items-center justify-center gap-1.5 lg:gap-3">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 lg:w-16 lg:h-16 rounded-xl lg:rounded-2xl bg-white/95 border-2 border-white shadow-md flex items-center justify-center p-1.5">
                    <CountableIcon kind={theme.icon} size={46} className="w-full h-full" />
                  </div>
                  {theme.glyph && (
                    <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 lg:px-3.5 lg:py-1.5 rounded-xl lg:rounded-2xl bg-white/95 border-2 border-white shadow-md text-sm sm:text-base lg:text-2xl font-extrabold text-[#1E293B] tabular-nums">
                      {theme.glyph}
                    </span>
                  )}
                </div>
                <span className={`absolute top-1.5 left-1.5 lg:top-2.5 lg:left-2.5 px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] lg:text-[11px] font-extrabold shadow-sm ${theme.badge}`}>
                  {meta.label}
                </span>
                {!game.isFree && (
                  <span
                    className="absolute top-1.5 right-1.5 lg:top-2.5 lg:right-2.5 w-5 h-5 lg:w-7 lg:h-7 rounded-full bg-white/95 text-[#64748B] flex items-center justify-center shadow-sm"
                    title="Paket Premium (Pratinjau)"
                  >
                    <Lock className="w-2.5 h-2.5 lg:w-3.5 lg:h-3.5" aria-hidden="true" />
                  </span>
                )}
              </div>

              {/* Minimal Title + Play Orb Row */}
              <div className="px-0.5 lg:px-1.5 pb-0.5 lg:pb-1 flex items-center justify-between gap-2 lg:gap-3 mt-auto">
                <div className="min-w-0">
                  <h2 className="text-xs sm:text-sm lg:text-lg font-extrabold text-[#1E293B] leading-tight line-clamp-2">{game.title}</h2>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] lg:text-xs font-bold text-[#475569] tabular-nums">
                    <Clock className="w-2.5 h-2.5 lg:w-3.5 lg:h-3.5 shrink-0" aria-hidden="true" />
                    {game.durationMinutes} mnt · Lv {game.level}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveGame(game);
                  }}
                  aria-label={`Mainkan ${game.title}`}
                  className="toy-play-orb w-8 h-8 sm:w-9 sm:h-9 lg:w-12 lg:h-12 rounded-full inline-flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 lg:w-5 lg:h-5 fill-white text-white ml-0.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Scenic Play Modal */}
      {activeGame && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#0F172A]/65"
          role="dialog"
          aria-modal="true"
          aria-label={`Permainan ${activeGame.title}`}
        >
          <div className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-[2rem] border-4 border-white shadow-2xl overflow-hidden bg-[#FFFDF7]">
            {/* Themed scenic backdrop */}
            <img
              src={GAME_THEME[activeGame.previewKey].bg}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[#FFFDF7]/35 pointer-events-none"
            />

            <div className="relative p-3 sm:p-5 lg:p-7 space-y-3 lg:space-y-5">
              <div className="flex items-center justify-between gap-2.5 bg-white/90 rounded-xl lg:rounded-2xl border-2 border-white px-3 py-2 lg:px-4 lg:py-3 shadow-sm">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Mascot mood="celebrate" size="sm" />
                  <div className="min-w-0">
                    <p className="text-[10px] lg:text-xs font-extrabold text-[#1D4ED8]">
                      {getModuleMeta(activeGame.moduleType).label} · Lv {activeGame.level}
                    </p>
                    <h2 className="text-base sm:text-lg lg:text-2xl font-extrabold text-[#1E293B] leading-tight truncate">
                      {activeGame.title}
                    </h2>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveGame(null)}
                  aria-label="Tutup permainan"
                  className="toy-btn toy-btn-white w-9 h-9 lg:w-11 lg:h-11 rounded-full inline-flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4 lg:w-5 lg:h-5" />
                </button>
              </div>

              <div className="toy-card bg-white/95 border-[#CBD5E1] border-b-[#94A3B8] p-3.5 sm:p-5 lg:p-6 shadow-xl">
                <QuickGamePlayer
                  key={activeGame.id}
                  gameKey={activeGame.previewKey}
                  title={activeGame.title}
                  onAwardStar={(gameTitle) =>
                    recordGameCompleted(
                      activeChild.id,
                      gameTitle,
                      activeGame.moduleType,
                      activeGame.durationMinutes
                    )
                  }
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
