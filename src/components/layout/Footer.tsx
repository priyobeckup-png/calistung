import React from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../common/BrandLogo';
import { PWAInstallButton } from '../common/PWAInstallButton';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#E2E8F0] bg-[#FAF6EB] mt-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <BrandLogo />
            <p className="text-sm text-[#475569] leading-relaxed">
              Belajar Seru, Tumbuh Pintar! Platform membaca, menulis, dan berhitung adaptif untuk anak usia 3–7 tahun.
            </p>
            <p className="text-xs text-[#64748B]">
              Versi saat ini: Fase 6 (Produksi, SEO, PWA &amp; Cloud Firebase).
            </p>
            <div className="pt-1">
              <PWAInstallButton />
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#1E293B] mb-3">Belajar</h3>
            <ul className="space-y-2 text-sm text-[#475569]">
              <li><Link to="/belajar" className="hover:text-[#1D4ED8] transition-colors">Dashboard Anak</Link></li>
              <li><Link to="/membaca" className="hover:text-[#1D4ED8] transition-colors">Modul Membaca</Link></li>
              <li><Link to="/menulis" className="hover:text-[#1D4ED8] transition-colors">Modul Menulis</Link></li>
              <li><Link to="/berhitung" className="hover:text-[#1D4ED8] transition-colors">Modul Berhitung</Link></li>
              <li><Link to="/game" className="hover:text-[#1D4ED8] transition-colors">Game Edukasi</Link></li>
              <li><Link to="/kuis" className="hover:text-[#1D4ED8] transition-colors">Kuis &amp; Evaluasi</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#1E293B] mb-3">Platform</h3>
            <ul className="space-y-2 text-sm text-[#475569]">
              <li><Link to="/toko" className="hover:text-[#1D4ED8] transition-colors">Toko Produk Digital</Link></li>
              <li><Link to="/orang-tua" className="hover:text-[#1D4ED8] transition-colors">Dashboard Orang Tua</Link></li>
              <li><Link to="/admin" className="hover:text-[#1D4ED8] transition-colors">Dashboard Admin</Link></li>
              <li><Link to="/daftar" className="hover:text-[#1D4ED8] transition-colors">Daftar Akun Orang Tua</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#1E293B] mb-3">Informasi &amp; Privasi</h3>
            <ul className="space-y-2 text-sm text-[#475569]">
              <li><Link to="/privasi" className="hover:text-[#1D4ED8] transition-colors">Kebijakan Privasi</Link></li>
              <li><Link to="/syarat" className="hover:text-[#1D4ED8] transition-colors">Syarat Penggunaan</Link></li>
              <li className="text-[#64748B]">Kontak demo: halo@calistung.local</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#64748B]">
          <p>© 2026 CALISTUNG. Seluruh hak cipta dilindungi.</p>
          <p>Dirancang ramah anak dengan pengawasan orang tua atau wali.</p>
        </div>
      </div>
    </footer>
  );
};
