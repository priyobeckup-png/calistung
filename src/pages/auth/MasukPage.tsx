import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, ArrowRight, ShieldCheck } from 'lucide-react';
import { Mascot } from '../../components/mascot/Mascot';
import { DemoNotice } from '../../components/common/DemoNotice';
import { useApp } from '../../contexts/AppContext';

export const MasukPage: React.FC = () => {
  const { user, userProfile, isAdmin, signInWithGoogle, signOutUser, setDemoRole } = useApp();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleSignIn = async () => {
    setError('');
    setSubmitting(true);
    try {
      await signInWithGoogle();
      navigate('/orang-tua');
    } catch (err) {
      const code = typeof err === 'object' && err && 'code' in err ? String((err as { code?: unknown }).code) : '';
      if (code === 'auth/popup-closed-by-user') {
        setError('Jendela login Google ditutup sebelum selesai.');
      } else if (code === 'auth/popup-blocked') {
        setError('Popup login diblokir oleh browser. Izinkan popup untuk situs ini lalu coba lagi.');
      } else {
        setError('Gagal masuk dengan Google. Periksa koneksi internet dan coba lagi.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    setError('');
    setSubmitting(true);
    try {
      await signOutUser();
    } catch {
      setError('Gagal keluar dari akun. Silakan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5 space-y-4">
          <Mascot mood="happy" size="lg" />
          <h1 className="text-3xl font-extrabold text-[#1E293B]">Masuk ke CALISTUNG</h1>
          <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
            Gunakan akun Google orang tua atau wali untuk menyimpan profil anak, bintang, progres belajar, dan hasil kuis secara aman di cloud Firebase.
          </p>
          <DemoNotice
            compact
            message="Autentikasi saat ini menggunakan Google Sign-In. Login email/kata sandi belum diaktifkan di Firebase Console."
          />
        </div>

        <div className="lg:col-span-7 rounded-3xl bg-white border border-[#E2E8F0] p-6 sm:p-8 space-y-6">
          {user ? (
            <div className="space-y-5">
              <div className="flex items-start gap-3 rounded-2xl bg-[#F0FDF4] border border-[#BBF7D0] p-4">
                <ShieldCheck className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1 min-w-0">
                  <p className="text-sm font-bold text-[#14532D]">
                    Sudah masuk sebagai {userProfile?.displayName || user.displayName || 'Orang Tua'}
                  </p>
                  <p className="text-xs text-[#166534] break-all">{user.email}</p>
                  <p className="text-xs text-[#15803D] font-semibold">
                    Peran: {isAdmin ? 'Admin Terverifikasi' : 'Orang Tua / Wali'}
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  to="/orang-tua"
                  className="flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-full bg-[#1D4ED8] text-white text-sm font-bold hover:bg-[#1E40AF]"
                >
                  <span>Buka Dashboard Orang Tua</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-full border border-[#CBD5E1] text-[#334155] text-sm font-bold hover:bg-[#F8FAFC] cursor-pointer disabled:opacity-60"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  <span>Keluar</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-[#1E293B]">Masuk dengan Akun Orang Tua</h2>
                <p className="text-sm text-[#475569] leading-relaxed">
                  Profil anak selalu berada di bawah pengawasan akun orang tua. Setelah masuk, Anda dapat menambah dan mengelola beberapa profil anak sekaligus.
                </p>
              </div>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-3 min-h-[50px] px-6 rounded-full bg-[#1D4ED8] text-white text-sm sm:text-base font-bold hover:bg-[#1E40AF] transition-colors cursor-pointer disabled:opacity-60"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0 bg-white rounded-full p-0.5" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.5 5.5 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.2 0-5.9-2.1-6.9-5H1.1v3.1A12 12 0 0 0 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.1 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.1a12 12 0 0 0 0 10.8l4-3.1z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A11.9 11.9 0 0 0 12 0 12 12 0 0 0 1.1 6.6l4 3.1c1-2.9 3.7-4.9 6.9-4.9z"
                  />
                </svg>
                <span>{submitting ? 'Menghubungkan ke Google...' : 'Masuk dengan Google'}</span>
              </button>

              {error && (
                <p role="alert" className="text-sm font-semibold text-[#C2410C]">
                  {error}
                </p>
              )}

              <div className="pt-4 border-t border-[#E2E8F0] space-y-3">
                <p className="text-xs font-bold text-[#64748B]">Atau coba tanpa login (Mode Demo Lokal)</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setDemoRole('child');
                      navigate('/belajar');
                    }}
                    className="min-h-[44px] px-4 rounded-2xl border border-[#CBD5E1] bg-[#FFFDF7] text-sm font-bold text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
                  >
                    Coba Ruang Anak
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDemoRole('parent');
                      navigate('/orang-tua');
                    }}
                    className="min-h-[44px] px-4 rounded-2xl border border-[#CBD5E1] bg-[#FFFDF7] text-sm font-bold text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
                  >
                    Pratinjau Orang Tua
                  </button>
                </div>
              </div>

              <p className="text-center text-sm text-[#475569]">
                Orang tua baru?{' '}
                <Link to="/daftar" className="font-bold text-[#1D4ED8] hover:underline">
                  Baca persetujuan &amp; daftar di sini
                </Link>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
