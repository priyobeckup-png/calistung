export interface RouteSeoMeta {
  title: string;
  description: string;
  robots?: 'index, follow' | 'noindex, nofollow';
}

export const SITE_NAME = 'CALISTUNG';
export const DEFAULT_TITLE = 'CALISTUNG — Belajar Seru, Tumbuh Pintar!';
export const DEFAULT_DESCRIPTION =
  'Platform belajar membaca, menulis, dan berhitung adaptif untuk anak usia 3–7 tahun dengan audio Indonesia, game edukasi, dan pantauan orang tua.';

const ROUTE_SEO_MAP: Record<string, RouteSeoMeta> = {
  '/': {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  '/belajar': {
    title: 'Dashboard Anak — CALISTUNG',
    description:
      'Ruang belajar anak bersama Kiko dengan rekomendasi materi adaptif membaca, menulis, berhitung, dan koleksi bintang.',
  },
  '/membaca': {
    title: 'Modul Membaca Anak — CALISTUNG',
    description:
      'Belajar huruf vokal, konsonan, suku kata terbuka, kata, dan kalimat sederhana secara bertahap dengan audio bahasa Indonesia.',
  },
  '/menulis': {
    title: 'Modul Menulis & Tracing — CALISTUNG',
    description:
      'Latihan garis dasar, menebalkan huruf kapital, huruf kecil, angka, dan menyalin kata pada kanvas interaktif ramah jari.',
  },
  '/berhitung': {
    title: 'Modul Berhitung Visual — CALISTUNG',
    description:
      'Kenali angka, hitung benda visual, urutkan bilangan, serta latihan penjumlahan dan pengurangan sederhana usia 3–7 tahun.',
  },
  '/game': {
    title: 'Game Edukasi Anak — CALISTUNG',
    description:
      '12 permainan edukasi membaca, menulis, dan berhitung yang menyenangkan untuk memperkuat pemahaman anak tanpa tekanan.',
  },
  '/kuis': {
    title: 'Kuis & Asesmen Adaptif — CALISTUNG',
    description:
      'Evaluasi ringan tanpa hukuman untuk menyesuaikan level membaca, menulis, dan berhitung sesuai kemampuan aktual anak.',
  },
  '/toko': {
    title: 'Toko Produk Digital — CALISTUNG',
    description:
      'Paket aplikasi pembelajaran premium, lembar kerja cetak (worksheet), dan materi panduan guru PAUD/TK terpercaya.',
  },
  '/orang-tua': {
    title: 'Dashboard Orang Tua — CALISTUNG',
    description:
      'Pantau perkembangan belajar anak, atur profil, target menit harian, riwayat kuis, pesanan, serta lisensi digital.',
    robots: 'noindex, nofollow',
  },
  '/masuk': {
    title: 'Masuk Akun — CALISTUNG',
    description: 'Masuk dengan akun Google orang tua atau wali untuk menyinkronkan progres belajar anak.',
    robots: 'noindex, nofollow',
  },
  '/daftar': {
    title: 'Daftar Orang Tua — CALISTUNG',
    description: 'Buat akun orang tua atau guru untuk mendampingi belajar CALISTUNG anak di semua perangkat.',
    robots: 'noindex, nofollow',
  },
  '/admin': {
    title: 'Dashboard Admin — CALISTUNG',
    description: 'Pengelolaan sistem CALISTUNG khusus administrator terverifikasi.',
    robots: 'noindex, nofollow',
  },
  '/privasi': {
    title: 'Kebijakan Privasi — CALISTUNG',
    description: 'Komitmen perlindungan data anak dan orang tua pada platform CALISTUNG.',
  },
  '/syarat': {
    title: 'Syarat Penggunaan — CALISTUNG',
    description: 'Ketentuan penggunaan layanan belajar digital, lisensi, dan produk CALISTUNG.',
  },
};

export function getSeoForPath(pathname: string): RouteSeoMeta {
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/';
  if (ROUTE_SEO_MAP[clean]) {
    return ROUTE_SEO_MAP[clean];
  }
  if (clean.startsWith('/toko/')) {
    return {
      title: 'Detail Produk Digital — CALISTUNG',
      description:
        'Informasi lengkap produk edukasi digital CALISTUNG beserta isi paket, rentang usia, dan lisensi resmi.',
    };
  }
  return {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  };
}

export function resolveCanonicalUrl(origin: string, pathname: string): string {
  const safeOrigin = origin.replace(/\/+$/, '');
  const cleanPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const normalized = cleanPath.length > 1 ? cleanPath.replace(/\/+$/, '') : '/';
  return `${safeOrigin}${normalized}`;
}
