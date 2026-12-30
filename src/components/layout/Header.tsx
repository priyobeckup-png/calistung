import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { PWAInstallButton } from '../common/PWAInstallButton';
import { useApp } from '../../contexts/AppContext';

const NAV_LINKS = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/belajar', label: 'Belajar', end: false },
  { to: '/game', label: 'Game', end: false },
  { to: '/toko', label: 'Toko', end: false },
  { to: '/orang-tua', label: 'Orang Tua', end: false },
];

export const Header: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { cartTotals, setCartOpen, user, userProfile, signOutUser } = useApp();
  const displayFirstName = (userProfile?.displayName || user?.displayName || 'Akun').split(' ')[0];

  return (
    <header className="sticky top-0 z-40 bg-[#FFFDF7]/95 backdrop-blur-sm border-b border-[#E2E8F0]">
      <div className="mx-auto max-w-6xl px-3.5 sm:px-5 lg:px-8 h-14 lg:h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand */}
        <BrandLogo />

        {/* Zone 2: 5 concise single-line nav links */}
        <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-5 lg:gap-7">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `text-sm lg:text-[15px] font-semibold whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b-2 ${
                  isActive
                    ? 'text-[#1D4ED8] border-[#60A5FA]'
                    : 'text-[#475569] border-transparent hover:text-[#1E293B] hover:border-[#CBD5E1]'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: 1 primary action (+ cart indicator only when items exist) */}
        <div className="flex items-center gap-3 shrink-0">
          {cartTotals.itemCount > 0 && (
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Buka keranjang (${cartTotals.itemCount} item)`}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-full bg-[#FEF9C3] text-[#713F12] text-sm font-bold hover:bg-[#FEF08A] transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{cartTotals.itemCount}</span>
            </button>
          )}

          {user ? (
            <Link
              to="/orang-tua"
              className="hidden sm:inline-flex items-center justify-center min-h-[40px] px-4 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] text-sm font-bold hover:bg-[#DBEAFE] transition-colors whitespace-nowrap shrink-0 max-w-[160px] truncate"
            >
              {displayFirstName}
            </Link>
          ) : (
            <Link
              to="/masuk"
              className="hidden sm:inline-flex items-center justify-center min-h-[40px] px-5 rounded-full bg-[#1D4ED8] text-white text-sm font-bold hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0"
            >
              Masuk
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-panel"
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full text-[#334155] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-panel"
          aria-label="Navigasi seluler"
          className="md:hidden border-t border-[#E2E8F0] bg-[#FFFDF7] px-3.5 py-2.5 space-y-0.5"
        >
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block min-h-[42px] px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                    : 'text-[#334155] hover:bg-[#F8FAFC]'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <div className="pt-2 border-t border-[#E2E8F0] mt-2 flex flex-col gap-2">
            <PWAInstallButton variant="compact" className="w-full" />
            {user ? (
              <>
                <Link
                  to="/orang-tua"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center min-h-[44px] rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] text-sm font-bold"
                >
                  Akun: {displayFirstName}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    void signOutUser();
                  }}
                  className="flex items-center justify-center min-h-[44px] rounded-full border border-[#CBD5E1] text-[#334155] text-sm font-bold cursor-pointer"
                >
                  Keluar
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/masuk"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center min-h-[44px] rounded-full bg-[#1D4ED8] text-white text-sm font-bold hover:bg-[#1E40AF]"
                >
                  Masuk
                </Link>
                <Link
                  to="/daftar"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center min-h-[44px] rounded-full border border-[#CBD5E1] text-[#334155] text-sm font-bold hover:bg-[#F8FAFC]"
                >
                  Daftar Orang Tua
                </Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
};
