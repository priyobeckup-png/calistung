import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

interface LegalPageProps {
  type: 'privasi' | 'syarat';
}

export const LegalPage: React.FC<LegalPageProps> = ({ type }) => {
  const isPrivacy = type === 'privasi';

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-bold text-[#475569] hover:text-[#1D4ED8]"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Kembali ke Beranda</span>
      </Link>

      <h1 className="text-3xl font-extrabold text-[#1E293B]">
        {isPrivacy ? 'Kebijakan Privasi CALISTUNG' : 'Syarat Penggunaan CALISTUNG'}
      </h1>

      <div className="rounded-3xl bg-white border border-[#E2E8F0] p-6 sm:p-8 space-y-5 text-sm sm:text-base text-[#475569] leading-relaxed">
        {isPrivacy ? (
          <>
            <p>
              CALISTUNG dirancang khusus untuk anak usia 3–7 tahun dengan pengawasan penuh orang tua atau wali. Saat digunakan tanpa masuk akun, progres belajar tersimpan secara lokal pada perangkat Anda.
            </p>
            <h2 className="text-lg font-bold text-[#1E293B]">1. Perlindungan Data Anak</h2>
            <p>
              Seluruh profil anak wajib berada di bawah akun Google orang tua atau wali yang terverifikasi dan dilindungi oleh aturan keamanan Cloud Firestore. Kami hanya mengumpulkan data minimum seperti nama panggilan dan tahun lahir untuk menyesuaikan tingkat pembelajaran.
            </p>
            <h2 className="text-lg font-bold text-[#1E293B]">2. Tanpa Iklan &amp; Tanpa Pelacakan Agresif</h2>
            <p>
              Ruang belajar anak bebas dari iklan pihak ketiga dan mekanisme manipulatif. Audio berbasis browser hanya diputar setelah pengguna menekan tombol dengarkan, dan email pribadi orang tua tidak pernah ditampilkan secara publik.
            </p>
          </>
        ) : (
          <>
            <p>
              Selamat datang di CALISTUNG. Dokumen ini menjelaskan ketentuan umum penggunaan platform pembelajaran digital, produk worksheet, dan akun pendampingan orang tua.
            </p>
            <h2 className="text-lg font-bold text-[#1E293B]">1. Akun, Sinkronisasi &amp; Pembayaran</h2>
            <p>
              Pengguna dapat mencoba materi gratis secara lokal maupun masuk dengan akun Google untuk sinkronisasi cloud. Harga produk dihitung oleh server; pembayaran berbayar menggunakan integrasi Midtrans/Xendit yang aktif penuh setelah kunci API gateway dikonfigurasi oleh pengelola.
            </p>
            <h2 className="text-lg font-bold text-[#1E293B]">2. Lisensi Produk Digital</h2>
            <p>
              File worksheet dan paket guru yang diperoleh melalui toko digital ditujukan untuk pemakaian pribadi keluarga atau satu ruang kelas sesuai jenis lisensi, dan tidak untuk didistribusikan ulang secara komersial.
            </p>
          </>
        )}
      </div>
    </div>
  );
};
