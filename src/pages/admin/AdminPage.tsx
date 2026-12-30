import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  Download,
  Eye,
  EyeOff,
  Plus,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import { DEMO_COUPONS, DEMO_GAMES, DEMO_LESSONS, DEMO_USERS_ADMIN } from '../../constants/demoData';
import { useApp } from '../../contexts/AppContext';
import { DemoNotice } from '../../components/common/DemoNotice';
import { formatRupiah } from '../../utils/format';
import { buildOrdersCsv, computeAdminOrderSummary } from '../../utils/adminStats';
import {
  adminDeleteCoupon,
  adminDeleteLesson,
  adminSaveCoupon,
  adminSaveLesson,
  adminSaveProduct,
  adminSeedLessonsBatch,
  adminUpdateLicenseStatus,
  adminUpdateOrderStatus,
  fetchAdminOverviewBundle,
  type AdminUserSummary,
} from '../../services/firebase/adminService';
import type {
  ChildProfile,
  CouponCode,
  DigitalProduct,
  LessonItem,
  LicenseRecord,
  ModuleType,
  OrderRecord,
} from '../../types';

type AdminTab = 'ringkasan' | 'produk' | 'materi' | 'pengguna' | 'transaksi' | 'kupon';
type OrderFilter = 'semua' | 'lunas' | 'menunggu_pembayaran' | 'gagal';

const COUPON_CODE_PATTERN = /^[A-Z0-9_-]{3,24}$/;

const ORDER_STATUS_META: Record<
  OrderRecord['status'],
  { label: string; className: string }
> = {
  lunas: {
    label: 'Lunas',
    className: 'bg-[#F0FDF4] text-[#15803D] border border-[#86EFAC]',
  },
  menunggu_pembayaran: {
    label: 'Menunggu Pembayaran',
    className: 'bg-[#FEF9C3] text-[#854D0E] border border-[#FDE047]',
  },
  demo_tersimpan: {
    label: 'Pratinjau',
    className: 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]',
  },
  gagal: {
    label: 'Gagal',
    className: 'bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]',
  },
};

function shortenUid(uid: string): string {
  if (uid.length <= 12) return uid;
  return `${uid.slice(0, 6)}...${uid.slice(-4)}`;
}

function formatRupiahNumeric(value: number): string {
  const safe = Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
  return `Rp ${new Intl.NumberFormat('id-ID').format(safe)}`;
}

function getReadableError(err: unknown, fallback: string): string {
  if (err instanceof Error) {
    try {
      const parsed = JSON.parse(err.message) as { error?: string };
      if (parsed.error) return `${fallback}: ${parsed.error}`;
    } catch {
      if (err.message) return `${fallback}: ${err.message}`;
    }
  }
  return fallback;
}

export const AdminPage: React.FC = () => {
  const {
    products,
    updateProductPrice,
    toggleProductPublished,
    childrenList,
    orders,
    licenses,
    isAdmin,
    user,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('ringkasan');

  // Cloud Overview State (active when verified Admin)
  const [cloudLoading, setCloudLoading] = useState(false);
  const [cloudLoaded, setCloudLoaded] = useState(false);
  const [cloudUsers, setCloudUsers] = useState<AdminUserSummary[]>([]);
  const [cloudChildren, setCloudChildren] = useState<ChildProfile[]>([]);
  const [cloudOrders, setCloudOrders] = useState<OrderRecord[]>([]);
  const [cloudLicenses, setCloudLicenses] = useState<LicenseRecord[]>([]);
  const [cloudProductsCount, setCloudProductsCount] = useState(0);
  const [cloudCouponsCount, setCloudCouponsCount] = useState(0);
  const [cloudLessonsCount, setCloudLessonsCount] = useState(0);

  // Editable lists (synced from cloud when isAdmin loads, or local preview otherwise)
  const [lessonsList, setLessonsList] = useState<LessonItem[]>(DEMO_LESSONS);
  const [couponsList, setCouponsList] = useState<CouponCode[]>(DEMO_COUPONS);
  const [productDrafts, setProductDrafts] = useState<DigitalProduct[]>(products);

  // UI Messages & Busy states
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  // Filters
  const [productQuery, setProductQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState<'semua' | ModuleType>('semua');
  const [orderFilter, setOrderFilter] = useState<OrderFilter>('semua');

  // Inline delete confirmations (no window.confirm)
  const [confirmDeleteCoupon, setConfirmDeleteCoupon] = useState<string | null>(null);
  const [confirmDeleteLesson, setConfirmDeleteLesson] = useState<string | null>(null);

  // Add Lesson form
  const [showLessonForm, setShowLessonForm] = useState(false);
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonDesc, setLessonDesc] = useState('');
  const [lessonModule, setLessonModule] = useState<ModuleType>('membaca');
  const [lessonLevel, setLessonLevel] = useState(1);
  const [lessonStage, setLessonStage] = useState('Dasar');
  const [lessonCompetency, setLessonCompetency] = useState('');
  const [lessonMinutes, setLessonMinutes] = useState(5);
  const [lessonExamples, setLessonExamples] = useState('');
  const [lessonIsFree, setLessonIsFree] = useState(true);
  const [lessonIsPublished, setLessonIsPublished] = useState(true);

  // Add Coupon form
  const [couponCode, setCouponCode] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(15);
  const [couponMinSubtotal, setCouponMinSubtotal] = useState(50000);
  const [couponDesc, setCouponDesc] = useState('');
  const [couponActive, setCouponActive] = useState(true);

  useEffect(() => {
    setProductDrafts(products);
  }, [products]);

  const showSuccess = (msg: string) => {
    setErrorMessage(null);
    setStatusMessage(msg);
  };

  const showError = (msg: string) => {
    setStatusMessage(null);
    setErrorMessage(msg);
  };

  const loadCloudOverview = useCallback(async () => {
    if (!isAdmin) return;
    setCloudLoading(true);
    setErrorMessage(null);
    try {
      const bundle = await fetchAdminOverviewBundle();
      setCloudUsers(bundle.users);
      setCloudChildren(bundle.children);
      setCloudOrders(bundle.orders);
      setCloudLicenses(bundle.licenses);
      setCloudProductsCount(bundle.cloudProductsCount);
      setCloudCouponsCount(bundle.cloudCouponsCount);
      setCloudLessonsCount(bundle.cloudLessonsCount);
      setCloudLoaded(true);

      if (bundle.cloudLessons.length > 0) {
        setLessonsList(bundle.cloudLessons);
      }
      if (bundle.cloudCoupons.length > 0) {
        setCouponsList(bundle.cloudCoupons);
      }
      if (bundle.cloudProducts.length > 0) {
        const metaMap = new Map(bundle.cloudProducts.map((p) => [p.id, p]));
        setProductDrafts((prev) =>
          prev.map((prod) => {
            const meta = metaMap.get(prod.id);
            if (!meta) return prod;
            return {
              ...prod,
              title: meta.title,
              category: meta.category,
              price: meta.price,
              accessType: meta.price === 0 ? 'free' : 'premium',
              isPublished: meta.isPublished,
            };
          })
        );
      }
    } catch (err) {
      showError(getReadableError(err, 'Gagal memuat data cloud admin'));
    } finally {
      setCloudLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      void loadCloudOverview();
    } else {
      setCloudLoaded(false);
      setCloudUsers([]);
      setCloudChildren([]);
      setCloudOrders([]);
      setCloudLicenses([]);
      setCloudProductsCount(0);
      setCloudCouponsCount(0);
      setCloudLessonsCount(0);
    }
  }, [isAdmin, loadCloudOverview]);

  // Effective datasets
  const effectiveUsers: AdminUserSummary[] = isAdmin && cloudLoaded
    ? cloudUsers
    : DEMO_USERS_ADMIN.map((u) => ({
        uid: u.id,
        displayName: u.name,
        role: u.role === 'admin' ? 'teacher' : 'parent',
        createdAt: u.joinedAt,
      }));

  const effectiveChildren = isAdmin && cloudLoaded ? cloudChildren : childrenList;
  const effectiveOrders = isAdmin && cloudLoaded ? cloudOrders : orders;
  const effectiveLicenses = isAdmin && cloudLoaded ? cloudLicenses : licenses;

  const orderSummary = useMemo(
    () => computeAdminOrderSummary(effectiveOrders),
    [effectiveOrders]
  );

  const activeLicensesCount = useMemo(
    () => effectiveLicenses.filter((l) => l.status === 'aktif').length,
    [effectiveLicenses]
  );

  const publishedProductsCount = useMemo(
    () => productDrafts.filter((p) => p.isPublished).length,
    [productDrafts]
  );

  const filteredProducts = useMemo(() => {
    const q = productQuery.trim().toLowerCase();
    if (!q) return productDrafts;
    return productDrafts.filter(
      (p) => p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
    );
  }, [productDrafts, productQuery]);

  const filteredLessons = useMemo(() => {
    if (moduleFilter === 'semua') return lessonsList;
    return lessonsList.filter((l) => l.moduleType === moduleFilter);
  }, [lessonsList, moduleFilter]);

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'semua') return effectiveOrders;
    return effectiveOrders.filter((o) => o.status === orderFilter);
  }, [effectiveOrders, orderFilter]);

  // Product actions
  const handlePriceChange = (productId: string, price: number) => {
    const safePrice = Number.isFinite(price) ? Math.max(0, Math.round(price)) : 0;
    setProductDrafts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? { ...p, price: safePrice, accessType: safePrice === 0 ? 'free' : 'premium' }
          : p
      )
    );
    updateProductPrice(productId, safePrice);
  };

  const handleToggleProduct = (productId: string) => {
    setProductDrafts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, isPublished: !p.isPublished } : p))
    );
    toggleProductPublished(productId);
  };

  const handleSaveProductCloud = async (product: DigitalProduct) => {
    if (!isAdmin) return;
    setBusyKey(`prod-${product.id}`);
    try {
      await adminSaveProduct(product);
      setCloudProductsCount((prev) => Math.max(prev, 1));
      showSuccess(`Produk "${product.title}" berhasil disimpan ke Cloud Firestore.`);
      await loadCloudOverview();
    } catch (err) {
      showError(getReadableError(err, `Gagal menyimpan produk "${product.title}"`));
    } finally {
      setBusyKey(null);
    }
  };

  const handleSaveAllProductsCloud = async () => {
    if (!isAdmin) return;
    setBusyKey('prod-all');
    try {
      const target = productDrafts.slice(0, 7);
      for (const prod of target) {
        await adminSaveProduct(prod);
      }
      showSuccess(`${target.length} produk berhasil disinkronkan ke koleksi /products Firestore.`);
      await loadCloudOverview();
    } catch (err) {
      showError(getReadableError(err, 'Gagal menyimpan seluruh produk ke cloud'));
    } finally {
      setBusyKey(null);
    }
  };

  // Lesson actions
  const handlePublishLessonsBatch = async () => {
    if (!isAdmin) return;
    setBusyKey('seed-lessons');
    try {
      const count = await adminSeedLessonsBatch(DEMO_LESSONS);
      showSuccess(`${count} materi awal berhasil dipublikasikan ke koleksi /lessons Firestore.`);
      await loadCloudOverview();
    } catch (err) {
      showError(getReadableError(err, 'Gagal mempublikasikan 10 materi awal'));
    } finally {
      setBusyKey(null);
    }
  };

  const handleCreateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = lessonTitle.trim();
    const desc = lessonDesc.trim();
    const comp = lessonCompetency.trim();
    if (title.length < 2 || desc.length < 4 || comp.length < 3) {
      showError('Judul, deskripsi, dan kompetensi materi wajib diisi lengkap.');
      return;
    }

    const slugPart = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 24);
    const id = `${lessonModule.slice(0, 4)}-${slugPart || 'materi'}-${Date.now().toString().slice(-4)}`;
    const examples = lessonExamples
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 12);

    const newLesson: LessonItem = {
      id,
      title: title.slice(0, 100),
      description: desc.slice(0, 300),
      moduleType: lessonModule,
      level: Math.min(5, Math.max(1, Math.round(lessonLevel))),
      stageLabel: lessonStage.trim().slice(0, 40) || 'Dasar',
      competency: comp.slice(0, 160),
      prerequisiteIds: [],
      estimatedMinutes: Math.min(60, Math.max(1, Math.round(lessonMinutes))),
      isFree: lessonIsFree,
      isPublished: lessonIsPublished,
      exampleItems: examples.length > 0 ? examples : [title.slice(0, 40)],
    };

    if (isAdmin) {
      setBusyKey('create-lesson');
      try {
        await adminSaveLesson(newLesson);
        setLessonsList((prev) => [newLesson, ...prev]);
        showSuccess(`Materi "${newLesson.title}" berhasil disimpan ke Firestore.`);
        await loadCloudOverview();
      } catch (err) {
        showError(getReadableError(err, 'Gagal menyimpan materi baru'));
        setBusyKey(null);
        return;
      } finally {
        setBusyKey(null);
      }
    } else {
      setLessonsList((prev) => [newLesson, ...prev]);
      showSuccess(`Materi "${newLesson.title}" ditambahkan ke pratinjau lokal.`);
    }

    setLessonTitle('');
    setLessonDesc('');
    setLessonCompetency('');
    setLessonExamples('');
    setLessonStage('Dasar');
    setLessonLevel(1);
    setLessonMinutes(5);
    setShowLessonForm(false);
  };

  const handleToggleLessonField = async (
    lesson: LessonItem,
    field: 'isPublished' | 'isFree'
  ) => {
    const updated: LessonItem = { ...lesson, [field]: !lesson[field] };
    if (isAdmin) {
      setBusyKey(`lesson-${lesson.id}`);
      try {
        await adminSaveLesson(updated);
        setLessonsList((prev) => prev.map((l) => (l.id === lesson.id ? updated : l)));
        showSuccess(`Materi "${lesson.title}" diperbarui di cloud.`);
      } catch (err) {
        showError(getReadableError(err, 'Gagal memperbarui materi'));
      } finally {
        setBusyKey(null);
      }
    } else {
      setLessonsList((prev) => prev.map((l) => (l.id === lesson.id ? updated : l)));
    }
  };

  const handleDeleteLesson = async (lesson: LessonItem) => {
    if (isAdmin) {
      setBusyKey(`del-lesson-${lesson.id}`);
      try {
        await adminDeleteLesson(lesson.id);
        setLessonsList((prev) => prev.filter((l) => l.id !== lesson.id));
        setCloudLessonsCount((prev) => Math.max(0, prev - 1));
        showSuccess(`Materi "${lesson.title}" berhasil dihapus dari cloud.`);
      } catch (err) {
        showError(getReadableError(err, 'Gagal menghapus materi'));
      } finally {
        setBusyKey(null);
        setConfirmDeleteLesson(null);
      }
    } else {
      setLessonsList((prev) => prev.filter((l) => l.id !== lesson.id));
      setConfirmDeleteLesson(null);
      showSuccess(`Materi "${lesson.title}" dihapus dari pratinjau lokal.`);
    }
  };

  // Order & License actions
  const handleUpdateOrderStatus = async (
    orderId: string,
    status: 'lunas' | 'gagal' | 'menunggu_pembayaran'
  ) => {
    if (!isAdmin) return;
    setBusyKey(`ord-${orderId}`);
    try {
      await adminUpdateOrderStatus(orderId, status);
      setCloudOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
      showSuccess(`Status pesanan ${orderId} diubah menjadi ${ORDER_STATUS_META[status].label}.`);
    } catch (err) {
      showError(getReadableError(err, 'Gagal memperbarui status pesanan'));
    } finally {
      setBusyKey(null);
    }
  };

  const handleToggleLicense = async (license: LicenseRecord) => {
    if (!isAdmin) return;
    const nextStatus = license.status === 'aktif' ? 'nonaktif' : 'aktif';
    setBusyKey(`lic-${license.id}`);
    try {
      await adminUpdateLicenseStatus(license.id, nextStatus);
      setCloudLicenses((prev) =>
        prev.map((l) => (l.id === license.id ? { ...l, status: nextStatus } : l))
      );
      showSuccess(`Lisensi ${license.code} diubah menjadi ${nextStatus === 'aktif' ? 'Aktif' : 'Nonaktif'}.`);
    } catch (err) {
      showError(getReadableError(err, 'Gagal memperbarui status lisensi'));
    } finally {
      setBusyKey(null);
    }
  };

  const handleExportOrdersCsv = () => {
    const csv = buildOrdersCsv(filteredOrders);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `calistung-transaksi-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showSuccess(`${filteredOrders.length} transaksi diekspor ke file CSV aman.`);
  };

  // Coupon actions
  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = couponCode.trim().toUpperCase();
    if (!COUPON_CODE_PATTERN.test(cleanCode)) {
      showError('Kode kupon harus 3–24 karakter (huruf besar A–Z, angka, garis bawah, atau strip).');
      return;
    }
    const discount = Math.round(couponDiscount);
    if (!Number.isFinite(discount) || discount < 1 || discount > 90) {
      showError('Diskon kupon harus antara 1% hingga 90%.');
      return;
    }
    const minSub = Math.max(0, Math.round(couponMinSubtotal));
    const desc = couponDesc.trim() || `Diskon ${discount}% untuk pembelian produk digital CALISTUNG.`;

    const newCoupon: CouponCode = {
      code: cleanCode,
      discountPercent: discount,
      minSubtotal: minSub,
      description: desc.slice(0, 180),
      active: couponActive,
    };

    if (isAdmin) {
      setBusyKey('create-coupon');
      try {
        await adminSaveCoupon(newCoupon);
        showSuccess(`Kupon ${cleanCode} berhasil disimpan ke Firestore.`);
        await loadCloudOverview();
      } catch (err) {
        showError(getReadableError(err, 'Gagal menyimpan kupon'));
        setBusyKey(null);
        return;
      } finally {
        setBusyKey(null);
      }
    } else {
      setCouponsList((prev) => {
        const exists = prev.some((c) => c.code === cleanCode);
        if (exists) return prev.map((c) => (c.code === cleanCode ? newCoupon : c));
        return [newCoupon, ...prev];
      });
      showSuccess(`Kupon ${cleanCode} ditambahkan ke pratinjau lokal.`);
    }

    setCouponCode('');
    setCouponDesc('');
    setCouponDiscount(15);
    setCouponMinSubtotal(50000);
    setCouponActive(true);
  };

  const handleToggleCoupon = async (coupon: CouponCode) => {
    const updated: CouponCode = { ...coupon, active: !coupon.active };
    if (isAdmin) {
      setBusyKey(`cpn-${coupon.code}`);
      try {
        await adminSaveCoupon(updated);
        setCouponsList((prev) => prev.map((c) => (c.code === coupon.code ? updated : c)));
        showSuccess(`Kupon ${coupon.code} diubah menjadi ${updated.active ? 'Aktif' : 'Nonaktif'}.`);
      } catch (err) {
        showError(getReadableError(err, 'Gagal mengubah status kupon'));
      } finally {
        setBusyKey(null);
      }
    } else {
      setCouponsList((prev) => prev.map((c) => (c.code === coupon.code ? updated : c)));
    }
  };

  const handleDeleteCoupon = async (code: string) => {
    if (isAdmin) {
      setBusyKey(`del-cpn-${code}`);
      try {
        await adminDeleteCoupon(code);
        setCouponsList((prev) => prev.filter((c) => c.code !== code));
        setCloudCouponsCount((prev) => Math.max(0, prev - 1));
        showSuccess(`Kupon ${code} berhasil dihapus dari Firestore.`);
      } catch (err) {
        showError(getReadableError(err, 'Gagal menghapus kupon'));
      } finally {
        setBusyKey(null);
        setConfirmDeleteCoupon(null);
      }
    } else {
      setCouponsList((prev) => prev.filter((c) => c.code !== code));
      setConfirmDeleteCoupon(null);
      showSuccess(`Kupon ${code} dihapus dari pratinjau lokal.`);
    }
  };

  const tabs: { key: AdminTab; label: string }[] = [
    { key: 'ringkasan', label: 'Ringkasan' },
    { key: 'produk', label: 'Produk & Harga' },
    { key: 'materi', label: 'Materi & Game' },
    { key: 'pengguna', label: 'Pengguna & Anak' },
    { key: 'transaksi', label: 'Transaksi & Lisensi' },
    { key: 'kupon', label: 'Kupon' },
  ];

  const kpiCards = [
    {
      label: isAdmin && cloudLoaded ? 'Total Pengguna' : 'Pengguna (Demo)',
      value: String(effectiveUsers.length),
      hint: 'Tanpa ekspos email pribadi',
    },
    {
      label: isAdmin && cloudLoaded ? 'Total Profil Anak' : 'Profil Anak (Demo)',
      value: String(effectiveChildren.length),
      hint: 'Akun anak terpantau orang tua',
    },
    {
      label: isAdmin && cloudLessonsCount > 0 ? 'Materi Cloud' : 'Materi Katalog',
      value: String(lessonsList.length),
      hint: `${DEMO_GAMES.length} game edukasi tersedia`,
    },
    {
      label: 'Produk Tayang',
      value: `${publishedProductsCount}/${productDrafts.length}`,
      hint: isAdmin && cloudLoaded ? `${cloudProductsCount} tersimpan di cloud` : 'Pratinjau katalog',
    },
    {
      label: 'Pesanan Lunas',
      value: String(orderSummary.paidOrdersCount),
      hint: `Dari ${orderSummary.totalOrders} total pesanan`,
    },
    {
      label: 'Total Omzet',
      value: formatRupiahNumeric(orderSummary.grossRevenue),
      hint: `Diskon ${formatRupiahNumeric(orderSummary.totalDiscounts)}`,
    },
    {
      label: 'Menunggu Pembayaran',
      value: String(orderSummary.pendingOrdersCount),
      hint: `${orderSummary.failedOrdersCount} gagal`,
    },
    {
      label: 'Lisensi Aktif',
      value: String(activeLicensesCount),
      hint: `${effectiveLicenses.length} total lisensi`,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex items-center gap-2 text-sm font-bold text-[#1D4ED8]">
            <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Dashboard Admin</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-[#1E293B]">
            Kelola Sistem CALISTUNG
          </h1>
          <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
            {isAdmin
              ? `Masuk sebagai Admin Terverifikasi (${user?.email}). Semua perubahan cloud dilindungi Firestore Security Rules.`
              : 'Mode pratinjau manajemen sistem. Masuk dengan akun Google Admin terverifikasi untuk membaca & mengubah data cloud.'}
          </p>
        </div>

        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              disabled={cloudLoading}
              onClick={() => void loadCloudOverview()}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-full bg-white border border-[#CBD5E1] text-[#334155] text-sm font-bold hover:bg-[#F8FAFC] cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              <RefreshCw className={`w-4 h-4 ${cloudLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>{cloudLoading ? 'Memuat...' : 'Muat Ulang'}</span>
            </button>
            <button
              type="button"
              disabled={busyKey === 'seed-lessons'}
              onClick={() => void handlePublishLessonsBatch()}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-full bg-[#1D4ED8] text-white text-sm font-bold hover:bg-[#1E40AF] cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              <Upload className="w-4 h-4" aria-hidden="true" />
              <span>{busyKey === 'seed-lessons' ? 'Mengunggah...' : 'Publikasikan 10 Materi'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Feedback banners */}
      {statusMessage && (
        <div
          role="status"
          className="flex items-start justify-between gap-3 rounded-2xl bg-[#F0FDF4] border border-[#BBF7D0] px-4 py-3 text-sm font-semibold text-[#15803D]"
        >
          <span className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{statusMessage}</span>
          </span>
          <button
            type="button"
            aria-label="Tutup pesan sukses"
            onClick={() => setStatusMessage(null)}
            className="text-xs font-bold underline shrink-0 cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-sm font-semibold text-[#B91C1C]"
        >
          <span className="flex items-start gap-2">
            <XCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMessage}</span>
          </span>
          <button
            type="button"
            aria-label="Tutup pesan error"
            onClick={() => setErrorMessage(null)}
            className="text-xs font-bold underline shrink-0 cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {!isAdmin && (
        <DemoNotice message="Anda sedang melihat pratinjau lokal. Perubahan di tab ini hanya tersimpan sementara di browser hingga Anda masuk dengan akun Admin terverifikasi." />
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Menu Dashboard Admin">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={`min-h-[44px] px-4 rounded-full text-sm font-bold cursor-pointer transition-colors ${
              tab === t.key
                ? 'bg-[#1D4ED8] text-white'
                : 'bg-white border border-[#CBD5E1] text-[#334155] hover:bg-[#F8FAFC]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB: RINGKASAN */}
      {tab === 'ringkasan' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {kpiCards.map((stat) => (
              <div
                key={stat.label}
                className="rounded-3xl bg-white border border-[#E2E8F0] p-5 sm:p-6 flex flex-col justify-between gap-2"
              >
                <p className="text-xs font-bold text-[#64748B]">{stat.label}</p>
                <p className="text-2xl sm:text-3xl font-extrabold text-[#1E293B] tabular-nums break-words">
                  {stat.value}
                </p>
                <p className="text-xs text-[#64748B]">{stat.hint}</p>
              </div>
            ))}
          </div>

          {isAdmin && (
            <div className="rounded-3xl bg-[#EFF6FF] border border-[#BFDBFE] p-5 sm:p-6 space-y-3">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#1E3A8A]">
                <Cloud className="w-4 h-4" aria-hidden="true" />
                <span>Ringkasan Sinkronisasi Firestore</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-sm">
                {[
                  { label: '/users', count: cloudUsers.length },
                  { label: '/children', count: cloudChildren.length },
                  { label: '/products', count: cloudProductsCount },
                  { label: '/coupons', count: cloudCouponsCount },
                  { label: '/lessons', count: cloudLessonsCount },
                ].map((c) => (
                  <div key={c.label} className="rounded-2xl bg-white border border-[#DBEAFE] px-4 py-3">
                    <p className="text-xs font-bold text-[#475569]">{c.label}</p>
                    <p className="text-xl font-extrabold text-[#1D4ED8] tabular-nums">{c.count}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB: PRODUK & HARGA */}
      {tab === 'produk' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search
                className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={productQuery}
                onChange={(e) => setProductQuery(e.target.value)}
                placeholder="Cari produk atau kategori..."
                aria-label="Cari produk"
                className="w-full min-h-[44px] pl-10 pr-4 rounded-2xl border border-[#CBD5E1] bg-white text-sm text-[#1E293B]"
              />
            </div>

            {isAdmin && (
              <button
                type="button"
                disabled={busyKey === 'prod-all'}
                onClick={() => void handleSaveAllProductsCloud()}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-full bg-[#1D4ED8] text-white text-sm font-bold hover:bg-[#1E40AF] cursor-pointer disabled:opacity-60 whitespace-nowrap"
              >
                <Save className="w-4 h-4" aria-hidden="true" />
                <span>{busyKey === 'prod-all' ? 'Menyimpan...' : 'Simpan Semua Produk'}</span>
              </button>
            )}
          </div>

          <div className="overflow-x-auto rounded-3xl border border-[#E2E8F0] bg-white">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#FAF6EB] text-xs font-bold text-[#475569]">
                  <th className="px-4 py-3.5">Produk</th>
                  <th className="px-4 py-3.5">Kategori</th>
                  <th className="px-4 py-3.5">Ubah Harga (Rp)</th>
                  <th className="px-4 py-3.5">Status Publikasi</th>
                  <th className="px-4 py-3.5">Cloud</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {filteredProducts.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3.5 font-bold text-[#1E293B] min-w-[200px]">{p.title}</td>
                    <td className="px-4 py-3.5 text-[#64748B] capitalize whitespace-nowrap">{p.category}</td>
                    <td className="px-4 py-3.5">
                      <input
                        type="number"
                        min={0}
                        step={1000}
                        aria-label={`Harga ${p.title}`}
                        value={p.price}
                        onChange={(e) => handlePriceChange(p.id, Number(e.target.value))}
                        className="w-32 min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] text-sm tabular-nums bg-[#FFFDF7]"
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => handleToggleProduct(p.id)}
                        className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full text-xs font-bold cursor-pointer whitespace-nowrap ${
                          p.isPublished
                            ? 'bg-[#F0FDF4] text-[#15803D] border border-[#86EFAC]'
                            : 'bg-[#F1F5F9] text-[#475569] border border-[#CBD5E1]'
                        }`}
                      >
                        {p.isPublished ? <Eye className="w-3.5 h-3.5" aria-hidden="true" /> : <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />}
                        <span>{p.isPublished ? 'Tayang' : 'Disembunyikan'}</span>
                      </button>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      {isAdmin ? (
                        <button
                          type="button"
                          disabled={busyKey === `prod-${p.id}`}
                          onClick={() => void handleSaveProductCloud(p)}
                          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] text-xs font-bold hover:bg-[#DBEAFE] cursor-pointer disabled:opacity-60"
                        >
                          <Save className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{busyKey === `prod-${p.id}` ? 'Simpan...' : 'Simpan'}</span>
                        </button>
                      ) : (
                        <span className="text-xs font-semibold text-[#64748B]">Pratinjau lokal</span>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredProducts.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-sm text-[#64748B]">
                      Tidak ada produk yang cocok dengan pencarian.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: MATERI & GAME */}
      {tab === 'materi' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(['semua', 'membaca', 'menulis', 'berhitung'] as const).map((mod) => (
                <button
                  key={mod}
                  type="button"
                  onClick={() => setModuleFilter(mod)}
                  className={`min-h-[40px] px-4 rounded-full text-xs font-bold capitalize cursor-pointer ${
                    moduleFilter === mod
                      ? 'bg-[#1E293B] text-white'
                      : 'bg-white border border-[#CBD5E1] text-[#334155] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {mod}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowLessonForm((prev) => !prev)}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-full bg-[#1D4ED8] text-white text-sm font-bold hover:bg-[#1E40AF] cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{showLessonForm ? 'Tutup Form' : 'Tambah Materi'}</span>
            </button>
          </div>

          {showLessonForm && (
            <form
              onSubmit={(e) => void handleCreateLesson(e)}
              className="rounded-3xl bg-white border border-[#E2E8F0] p-5 sm:p-6 space-y-4"
            >
              <h2 className="text-lg font-extrabold text-[#1E293B]">Buat Materi Baru</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <label className="flex flex-col gap-1.5 text-xs font-bold text-[#475569]">
                  <span>Judul Materi</span>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={lessonTitle}
                    onChange={(e) => setLessonTitle(e.target.value)}
                    placeholder="Contoh: Mengenal Suku Kata Ba-Bi-Bu"
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] text-sm font-normal text-[#1E293B] bg-[#FFFDF7]"
                  />
                </label>

                <label className="flex flex-col gap-1.5 text-xs font-bold text-[#475569]">
                  <span>Modul</span>
                  <select
                    value={lessonModule}
                    onChange={(e) => setLessonModule(e.target.value as ModuleType)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] text-sm font-normal text-[#1E293B] bg-[#FFFDF7]"
                  >
                    <option value="membaca">Membaca</option>
                    <option value="menulis">Menulis</option>
                    <option value="berhitung">Berhitung</option>
                  </select>
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1.5 text-xs font-bold text-[#475569]">
                    <span>Level (1–5)</span>
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={lessonLevel}
                      onChange={(e) => setLessonLevel(Number(e.target.value))}
                      className="w-full min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] text-sm tabular-nums font-normal bg-[#FFFDF7]"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5 text-xs font-bold text-[#475569]">
                    <span>Menit</span>
                    <input
                      type="number"
                      min={1}
                      max={60}
                      value={lessonMinutes}
                      onChange={(e) => setLessonMinutes(Number(e.target.value))}
                      className="w-full min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] text-sm tabular-nums font-normal bg-[#FFFDF7]"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1.5 text-xs font-bold text-[#475569]">
                  <span>Tahap Belajar</span>
                  <input
                    type="text"
                    maxLength={40}
                    value={lessonStage}
                    onChange={(e) => setLessonStage(e.target.value)}
                    placeholder="Dasar / Menengah"
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] text-sm font-normal bg-[#FFFDF7]"
                  />
                </label>

                <label className="flex flex-col gap-1.5 text-xs font-bold text-[#475569] sm:col-span-2">
                  <span>Kompetensi Dasar</span>
                  <input
                    type="text"
                    required
                    maxLength={160}
                    value={lessonCompetency}
                    onChange={(e) => setLessonCompetency(e.target.value)}
                    placeholder="Anak mampu mengenali dan mengucapkan bunyi vokal."
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] text-sm font-normal bg-[#FFFDF7]"
                  />
                </label>

                <label className="flex flex-col gap-1.5 text-xs font-bold text-[#475569] sm:col-span-2">
                  <span>Deskripsi Singkat</span>
                  <input
                    type="text"
                    required
                    maxLength={300}
                    value={lessonDesc}
                    onChange={(e) => setLessonDesc(e.target.value)}
                    placeholder="Penjelasan ramah orang tua & anak."
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] text-sm font-normal bg-[#FFFDF7]"
                  />
                </label>

                <label className="flex flex-col gap-1.5 text-xs font-bold text-[#475569]">
                  <span>Contoh Item (pisah koma)</span>
                  <input
                    type="text"
                    value={lessonExamples}
                    onChange={(e) => setLessonExamples(e.target.value)}
                    placeholder="ba, bi, bu, be, bo"
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] text-sm font-normal bg-[#FFFDF7]"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-6">
                <label className="inline-flex items-center gap-2 text-sm font-semibold text-[#334155] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={lessonIsFree}
                    onChange={(e) => setLessonIsFree(e.target.checked)}
                    className="w-4 h-4 accent-[#1D4ED8]"
                  />
                  <span>Akses Gratis</span>
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-semibold text-[#334155] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={lessonIsPublished}
                    onChange={(e) => setLessonIsPublished(e.target.checked)}
                    className="w-4 h-4 accent-[#1D4ED8]"
                  />
                  <span>Langsung Tayang</span>
                </label>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={busyKey === 'create-lesson'}
                  className="inline-flex items-center gap-2 min-h-[44px] px-6 rounded-full bg-[#1D4ED8] text-white text-sm font-bold hover:bg-[#1E40AF] cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-4 h-4" aria-hidden="true" />
                  <span>{busyKey === 'create-lesson' ? 'Menyimpan...' : isAdmin ? 'Simpan ke Cloud' : 'Simpan Pratinjau'}</span>
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto rounded-3xl border border-[#E2E8F0] bg-white">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#FAF6EB] text-xs font-bold text-[#475569]">
                  <th className="px-4 py-3.5">Judul Materi</th>
                  <th className="px-4 py-3.5">Modul</th>
                  <th className="px-4 py-3.5">Level</th>
                  <th className="px-4 py-3.5">Akses</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {filteredLessons.map((lesson) => (
                  <tr key={lesson.id}>
                    <td className="px-4 py-3 min-w-[200px]">
                      <p className="font-bold text-[#1E293B]">{lesson.title}</p>
                      <p className="text-xs text-[#64748B]">{lesson.stageLabel} · {lesson.estimatedMinutes} mnt</p>
                    </td>
                    <td className="px-4 py-3 capitalize text-[#475569] whitespace-nowrap">{lesson.moduleType}</td>
                    <td className="px-4 py-3 tabular-nums whitespace-nowrap">Level {lesson.level}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <button
                        type="button"
                        disabled={busyKey === `lesson-${lesson.id}`}
                        onClick={() => void handleToggleLessonField(lesson, 'isFree')}
                        className={`min-h-[36px] px-3 rounded-full text-xs font-bold cursor-pointer ${
                          lesson.isFree
                            ? 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]'
                            : 'bg-[#FFF7ED] text-[#C2410C] border border-[#FED7AA]'
                        }`}
                      >
                        {lesson.isFree ? 'Gratis' : 'Premium'}
                      </button>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <button
                        type="button"
                        disabled={busyKey === `lesson-${lesson.id}`}
                        onClick={() => void handleToggleLessonField(lesson, 'isPublished')}
                        className={`min-h-[36px] px-3 rounded-full text-xs font-bold cursor-pointer ${
                          lesson.isPublished
                            ? 'bg-[#F0FDF4] text-[#15803D] border border-[#86EFAC]'
                            : 'bg-[#F1F5F9] text-[#475569] border border-[#CBD5E1]'
                        }`}
                      >
                        {lesson.isPublished ? 'Tayang' : 'Draf'}
                      </button>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {confirmDeleteLesson === lesson.id ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={busyKey === `del-lesson-${lesson.id}`}
                            onClick={() => void handleDeleteLesson(lesson)}
                            className="min-h-[36px] px-3 rounded-full bg-[#DC2626] text-white text-xs font-bold cursor-pointer"
                          >
                            Ya, Hapus
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteLesson(null)}
                            className="min-h-[36px] px-3 rounded-full bg-[#F1F5F9] text-[#334155] text-xs font-bold cursor-pointer"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          aria-label={`Hapus materi ${lesson.title}`}
                          onClick={() => setConfirmDeleteLesson(lesson.id)}
                          className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-full text-xs font-bold text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Hapus</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Katalog Game Edukasi */}
          <div className="space-y-3">
            <h2 className="text-lg font-extrabold text-[#1E293B]">
              Katalog Game Edukasi ({DEMO_GAMES.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {DEMO_GAMES.map((game) => (
                <div
                  key={game.id}
                  className="rounded-3xl bg-white border border-[#E2E8F0] p-4 flex flex-col justify-between gap-2"
                >
                  <div>
                    <p className="text-xs font-bold text-[#1D4ED8] capitalize">
                      {game.moduleType} · {game.difficulty}
                    </p>
                    <p className="font-extrabold text-[#1E293B] mt-0.5">{game.title}</p>
                  </div>
                  <p className="text-xs text-[#64748B]">
                    Level {game.level} · {game.durationMinutes} mnt · {game.isFree ? 'Gratis' : 'Premium'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: PENGGUNA & ANAK */}
      {tab === 'pengguna' && (
        <div className="space-y-4">
          {!isAdmin && (
            <p className="text-sm text-[#475569]">
              Menampilkan data demo pratinjau. Alamat email pribadi disembunyikan demi privasi pengguna.
            </p>
          )}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="overflow-x-auto rounded-3xl border border-[#E2E8F0] bg-white">
              <div className="px-4 py-3.5 border-b border-[#E2E8F0] bg-[#FAF6EB] flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-[#1E293B]">
                  Daftar Pengguna ({effectiveUsers.length})
                </h2>
                <span className="text-xs font-semibold text-[#64748B]">Tanpa PII email</span>
              </div>
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-xs font-bold text-[#475569]">
                    <th className="px-4 py-3">Nama</th>
                    <th className="px-4 py-3">Peran</th>
                    <th className="px-4 py-3">UID</th>
                    <th className="px-4 py-3">Terdaftar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {effectiveUsers.map((u) => (
                    <tr key={u.uid}>
                      <td className="px-4 py-3 font-bold text-[#1E293B]">{u.displayName}</td>
                      <td className="px-4 py-3 capitalize text-[#475569]">
                        {u.role === 'teacher' ? 'Guru' : 'Orang Tua'}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[#64748B] tabular-nums whitespace-nowrap">
                        {shortenUid(u.uid)}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#64748B] tabular-nums whitespace-nowrap">
                        {u.createdAt}
                      </td>
                    </tr>
                  ))}
                  {effectiveUsers.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-4 py-6 text-center text-sm text-[#64748B]">
                        Belum ada pengguna terdaftar di cloud.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="overflow-x-auto rounded-3xl border border-[#E2E8F0] bg-white">
              <div className="px-4 py-3.5 border-b border-[#E2E8F0] bg-[#FAF6EB]">
                <h2 className="text-sm font-extrabold text-[#1E293B]">
                  Profil Anak ({effectiveChildren.length})
                </h2>
              </div>
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-xs font-bold text-[#475569]">
                    <th className="px-4 py-3">Nama Anak</th>
                    <th className="px-4 py-3">Thn Lahir</th>
                    <th className="px-4 py-3">Level (M/T/H)</th>
                    <th className="px-4 py-3">Bintang</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {effectiveChildren.map((c) => (
                    <tr key={c.id}>
                      <td className="px-4 py-3 font-bold text-[#1E293B]">{c.displayName}</td>
                      <td className="px-4 py-3 tabular-nums text-[#64748B]">{c.birthYear}</td>
                      <td className="px-4 py-3 tabular-nums">
                        {c.levels.membaca} / {c.levels.menulis} / {c.levels.berhitung}
                      </td>
                      <td className="px-4 py-3 tabular-nums font-bold text-[#A16207]">{c.stars}</td>
                    </tr>
                  ))}
                  {effectiveChildren.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-4 py-6 text-center text-sm text-[#64748B]">
                        Belum ada profil anak di cloud.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: TRANSAKSI & LISENSI */}
      {tab === 'transaksi' && (
        <div className="space-y-8">
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { key: 'semua', label: 'Semua' },
                    { key: 'lunas', label: 'Lunas' },
                    { key: 'menunggu_pembayaran', label: 'Menunggu' },
                    { key: 'gagal', label: 'Gagal' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setOrderFilter(f.key)}
                    className={`min-h-[40px] px-4 rounded-full text-xs font-bold cursor-pointer ${
                      orderFilter === f.key
                        ? 'bg-[#1E293B] text-white'
                        : 'bg-white border border-[#CBD5E1] text-[#334155] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleExportOrdersCsv}
                disabled={filteredOrders.length === 0}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-full bg-white border border-[#CBD5E1] text-[#1E293B] text-sm font-bold hover:bg-[#F8FAFC] cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Ekspor CSV ({filteredOrders.length})</span>
              </button>
            </div>

            <div className="overflow-x-auto rounded-3xl border border-[#E2E8F0] bg-white">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#FAF6EB] text-xs font-bold text-[#475569]">
                    <th className="px-4 py-3.5">Referensi</th>
                    <th className="px-4 py-3.5">Pembeli</th>
                    <th className="px-4 py-3.5">Produk</th>
                    <th className="px-4 py-3.5">Total</th>
                    <th className="px-4 py-3.5">Gateway</th>
                    <th className="px-4 py-3.5">Status</th>
                    {isAdmin && <th className="px-4 py-3.5">Aksi Admin</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {filteredOrders.map((ord) => {
                    const meta = ORDER_STATUS_META[ord.status];
                    return (
                      <tr key={ord.id}>
                        <td className="px-4 py-3.5 font-bold tabular-nums whitespace-nowrap">{ord.id}</td>
                        <td className="px-4 py-3.5 min-w-[130px]">{ord.customerName}</td>
                        <td className="px-4 py-3.5 text-[#475569] min-w-[180px]">{ord.productTitles.join(', ')}</td>
                        <td className="px-4 py-3.5 font-bold tabular-nums whitespace-nowrap">
                          {formatRupiah(ord.totalAmount)}
                        </td>
                        <td className="px-4 py-3.5 text-xs font-semibold text-[#64748B] whitespace-nowrap">
                          {ord.paymentGateway}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${meta.className}`}>
                            {meta.label}
                          </span>
                        </td>
                        {isAdmin && (
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              {ord.status !== 'lunas' && (
                                <button
                                  type="button"
                                  disabled={busyKey === `ord-${ord.id}`}
                                  onClick={() => void handleUpdateOrderStatus(ord.id, 'lunas')}
                                  className="min-h-[36px] px-3 rounded-full bg-[#F0FDF4] border border-[#86EFAC] text-[#15803D] text-xs font-bold hover:bg-[#DCFCE7] cursor-pointer disabled:opacity-60"
                                >
                                  Tandai Lunas
                                </button>
                              )}
                              {ord.status !== 'gagal' && (
                                <button
                                  type="button"
                                  disabled={busyKey === `ord-${ord.id}`}
                                  onClick={() => void handleUpdateOrderStatus(ord.id, 'gagal')}
                                  className="min-h-[36px] px-3 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-xs font-bold hover:bg-[#FEE2E2] cursor-pointer disabled:opacity-60"
                                >
                                  Tandai Gagal
                                </button>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                  {filteredOrders.length === 0 && (
                    <tr>
                      <td colSpan={isAdmin ? 7 : 6} className="px-4 py-8 text-center text-sm text-[#64748B]">
                        Tidak ada transaksi pada filter ini.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Lisensi / Entitlements */}
          <div className="space-y-3">
            <h2 className="text-lg font-extrabold text-[#1E293B]">
              Lisensi &amp; Hak Akses ({effectiveLicenses.length})
            </h2>
            <div className="overflow-x-auto rounded-3xl border border-[#E2E8F0] bg-white">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#FAF6EB] text-xs font-bold text-[#475569]">
                    <th className="px-4 py-3.5">Kode Lisensi</th>
                    <th className="px-4 py-3.5">Produk</th>
                    <th className="px-4 py-3.5">Order</th>
                    <th className="px-4 py-3.5">Tipe</th>
                    <th className="px-4 py-3.5">Status</th>
                    {isAdmin && <th className="px-4 py-3.5">Ubah</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {effectiveLicenses.map((lic) => (
                    <tr key={lic.id}>
                      <td className="px-4 py-3 font-mono text-xs font-bold text-[#1E293B] whitespace-nowrap">
                        {lic.code}
                      </td>
                      <td className="px-4 py-3 text-[#334155] min-w-[180px]">{lic.productTitle}</td>
                      <td className="px-4 py-3 text-xs tabular-nums text-[#64748B] whitespace-nowrap">
                        {lic.orderId}
                      </td>
                      <td className="px-4 py-3 capitalize text-xs font-bold text-[#475569] whitespace-nowrap">
                        {lic.accessType === 'premium' ? 'Premium' : 'Gratis'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                            lic.status === 'aktif'
                              ? 'bg-[#F0FDF4] text-[#15803D] border border-[#86EFAC]'
                              : 'bg-[#F1F5F9] text-[#475569] border border-[#CBD5E1]'
                          }`}
                        >
                          {lic.status === 'aktif' ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      {isAdmin && (
                        <td className="px-4 py-3 whitespace-nowrap">
                          <button
                            type="button"
                            disabled={busyKey === `lic-${lic.id}`}
                            onClick={() => void handleToggleLicense(lic)}
                            className="min-h-[36px] px-3.5 rounded-full bg-white border border-[#CBD5E1] text-xs font-bold text-[#334155] hover:bg-[#F8FAFC] cursor-pointer disabled:opacity-60"
                          >
                            {lic.status === 'aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                  {effectiveLicenses.length === 0 && (
                    <tr>
                      <td colSpan={isAdmin ? 6 : 5} className="px-4 py-8 text-center text-sm text-[#64748B]">
                        Belum ada lisensi yang diterbitkan.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: KUPON */}
      {tab === 'kupon' && (
        <div className="space-y-6">
          <form
            onSubmit={(e) => void handleCreateCoupon(e)}
            className="rounded-3xl bg-white border border-[#E2E8F0] p-5 sm:p-6 space-y-4"
          >
            <h2 className="text-lg font-extrabold text-[#1E293B]">Buat / Perbarui Kupon Diskon</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <label className="flex flex-col gap-1.5 text-xs font-bold text-[#475569]">
                <span>Kode Kupon</span>
                <input
                  type="text"
                  required
                  maxLength={24}
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ''))}
                  placeholder="PROMO2026"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] text-sm font-bold tracking-wide text-[#1E293B] bg-[#FFFDF7]"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-xs font-bold text-[#475569]">
                <span>Diskon (%)</span>
                <input
                  type="number"
                  required
                  min={1}
                  max={90}
                  value={couponDiscount}
                  onChange={(e) => setCouponDiscount(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] text-sm tabular-nums font-normal bg-[#FFFDF7]"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-xs font-bold text-[#475569]">
                <span>Minimal Belanja (Rp)</span>
                <input
                  type="number"
                  required
                  min={0}
                  step={5000}
                  value={couponMinSubtotal}
                  onChange={(e) => setCouponMinSubtotal(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] text-sm tabular-nums font-normal bg-[#FFFDF7]"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-xs font-bold text-[#475569]">
                <span>Deskripsi Promo</span>
                <input
                  type="text"
                  maxLength={180}
                  value={couponDesc}
                  onChange={(e) => setCouponDesc(e.target.value)}
                  placeholder="Diskon spesial tahun ajaran baru"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] text-sm font-normal bg-[#FFFDF7]"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <label className="inline-flex items-center gap-2 text-sm font-semibold text-[#334155] cursor-pointer">
                <input
                  type="checkbox"
                  checked={couponActive}
                  onChange={(e) => setCouponActive(e.target.checked)}
                  className="w-4 h-4 accent-[#1D4ED8]"
                />
                <span>Status Aktif</span>
              </label>

              <button
                type="submit"
                disabled={busyKey === 'create-coupon'}
                className="inline-flex items-center gap-2 min-h-[44px] px-6 rounded-full bg-[#1D4ED8] text-white text-sm font-bold hover:bg-[#1E40AF] cursor-pointer disabled:opacity-60"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>{busyKey === 'create-coupon' ? 'Menyimpan...' : isAdmin ? 'Simpan Kupon ke Cloud' : 'Tambah Kupon'}</span>
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {couponsList.map((c) => (
              <div
                key={c.code}
                className="rounded-3xl bg-white border border-[#E2E8F0] p-5 sm:p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-lg font-extrabold text-[#1D4ED8] tracking-wide">{c.code}</p>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        c.active
                          ? 'bg-[#F0FDF4] text-[#15803D] border border-[#86EFAC]'
                          : 'bg-[#F1F5F9] text-[#475569] border border-[#CBD5E1]'
                      }`}
                    >
                      {c.active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-[#1E293B] tabular-nums">
                    Diskon {c.discountPercent}% · Minimal {formatRupiahNumeric(c.minSubtotal)}
                  </p>
                  <p className="text-sm text-[#475569]">{c.description}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#F1F5F9]">
                  <button
                    type="button"
                    disabled={busyKey === `cpn-${c.code}`}
                    onClick={() => void handleToggleCoupon(c)}
                    className="min-h-[40px] px-4 rounded-full bg-white border border-[#CBD5E1] text-xs font-bold text-[#334155] hover:bg-[#F8FAFC] cursor-pointer disabled:opacity-60"
                  >
                    {c.active ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>

                  {confirmDeleteCoupon === c.code ? (
                    <>
                      <button
                        type="button"
                        disabled={busyKey === `del-cpn-${c.code}`}
                        onClick={() => void handleDeleteCoupon(c.code)}
                        className="min-h-[40px] px-4 rounded-full bg-[#DC2626] text-white text-xs font-bold cursor-pointer"
                      >
                        Ya, Hapus
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteCoupon(null)}
                        className="min-h-[40px] px-4 rounded-full bg-[#F1F5F9] text-[#334155] text-xs font-bold cursor-pointer"
                      >
                        Batal
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteCoupon(c.code)}
                      className="inline-flex items-center gap-1 min-h-[40px] px-4 rounded-full text-xs font-bold text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Hapus</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
