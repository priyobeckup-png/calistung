import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mascot } from '../../components/mascot/Mascot';
import { DemoNotice } from '../../components/common/DemoNotice';
import { useApp } from '../../contexts/AppContext';

export const DaftarPage: React.FC = () => {
  const { signInWithGoogle, user } = useApp();
  const navigate = useNavigate();
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleRegisterWithGoogle = async () => {
    if (!consent) {
      setError('Harap centang persetujuan orang tua/wali dan kebijakan privasi terlebih dahulu.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await signInWithGoogle();
      navigate('/orang-tua');
    } catch (err) {
      const code = typeof err === 'object' && err && 'code' in err ? String((err as { code?: unknown }).code) : '';
      if (code === 'auth/popup-closed-by-user') {
        setError('Jendela pendaftaran Google ditutup sebelum selesai.');
      } else {
        setError('Gagal mendaftar dengan Google. Coba kembali beberapa saat lagi.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5 space-y-4">
          <Mascot mood="wave" size="lg" />
          <h1 className="text-3xl font-extrabold text-[#1E293B]">Daftar Akun Orang Tua</h1>
          <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
            Di CALISTUNG, orang tua atau wali memegang kendali penuh atas profil anak, progres belajar, dan pengaturan audio.
          </p>
          <DemoNotice
            compact
            message="Akun dibuat otomatis saat Anda pertama kali masuk dengan Google. Email disimpan terpisah pada subkoleksi privat."
          />
        </div>

        <div className="lg:col-span-7 rounded-3xl bg-white border border-[#E2E8F0] p-6 sm:p-8 space-y-5">
          {user ? (
            <div className="space-y-4 text-center">
              <p className="text-base font-bold text-[#14532D]">
                Akun Anda sudah aktif ({user.email}).
              </p>
              <Link
                to="/orang-tua"
                className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-full bg-[#1D4ED8] text-white text-sm font-bold hover:bg-[#1E40AF]"
              >
                Lanjut ke Dashboard Orang Tua
              </Link>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-[#1E293B]">Komitmen Perlindungan Data Anak</h2>
                <ul className="space-y-2 text-sm text-[#475569] list-disc pl-5 leading-relaxed">
                  <li>Anak tidak membuat akun sendiri tanpa pengawasan orang tua atau wali.</li>
                  <li>Profil anak hanya menggunakan nama panggilan dan tahun lahir (tanpa alamat atau nomor telepon).</li>
                  <li>Hanya akun orang tua pemilik yang dapat melihat dan mengubah data belajar anaknya.</li>
                </ul>
              </div>

              <label className="flex items-start gap-2.5 text-xs sm:text-sm text-[#475569] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => {
                    setConsent(e.target.checked);
                    if (e.target.checked) setError('');
                  }}
                  className="mt-1 w-4 h-4 accent-[#1D4ED8] shrink-0"
                />
                <span>
                  Saya adalah orang tua/wali dan menyetujui{' '}
                  <Link to="/privasi" className="font-bold text-[#1D4ED8] hover:underline">
                    Kebijakan Privasi
                  </Link>{' '}
                  serta{' '}
                  <Link to="/syarat" className="font-bold text-[#1D4ED8] hover:underline">
                    Syarat Penggunaan
                  </Link>.
                </span>
              </label>

              {error && (
                <p role="alert" className="text-sm font-semibold text-[#C2410C]">
                  {error}
                </p>
              )}

              <button
                type="button"
                onClick={handleRegisterWithGoogle}
                disabled={submitting}
                className="w-full min-h-[48px] rounded-full bg-[#1D4ED8] text-white text-sm font-bold hover:bg-[#1E40AF] cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Memproses...' : 'Daftar & Masuk dengan Google'}
              </button>

              <p className="text-xs text-[#64748B] leading-relaxed">
                Ingin memakai pendaftaran email &amp; kata sandi? Aktifkan provider Email/Password di Firebase Console proyek Anda.
              </p>

              <p className="text-center text-sm text-[#475569]">
                Sudah memiliki akun?{' '}
                <Link to="/masuk" className="font-bold text-[#1D4ED8] hover:underline">
                  Masuk
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
