import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from './config';
import { handleFirestoreError, OperationType } from './errors';
import type {
  ChildProfile,
  CouponCode,
  DigitalProduct,
  LessonItem,
  LicenseRecord,
  ModuleType,
  OrderRecord,
  ProductCategory,
} from '../../types';
import {
  BLUEPRINT_LIMITS,
  clampInt,
  clampText,
  sanitizeAvatarColor,
  sanitizeId,
} from '../../utils/validation';

export interface AdminUserSummary {
  uid: string;
  displayName: string;
  role: 'parent' | 'teacher';
  createdAt: string;
}

export interface AdminCloudProductMeta {
  id: string;
  title: string;
  category: ProductCategory;
  price: number;
  isPublished: boolean;
}

export interface AdminOverviewBundle {
  users: AdminUserSummary[];
  children: ChildProfile[];
  orders: OrderRecord[];
  licenses: LicenseRecord[];
  cloudProducts: AdminCloudProductMeta[];
  cloudCoupons: CouponCode[];
  cloudLessons: LessonItem[];
  cloudProductsCount: number;
  cloudCouponsCount: number;
  cloudLessonsCount: number;
}

function toYmd(value: unknown): string {
  const d = value instanceof Timestamp ? value.toDate() : new Date();
  return d.toISOString().slice(0, 10);
}

function toProductCategory(val: unknown): ProductCategory {
  if (val === 'aplikasi' || val === 'worksheet' || val === 'bundling' || val === 'guru' || val === 'gratis') {
    return val;
  }
  return 'aplikasi';
}

function toModuleType(val: unknown): ModuleType {
  if (val === 'menulis' || val === 'berhitung') return val;
  return 'membaca';
}

export async function fetchAdminOverviewBundle(): Promise<AdminOverviewBundle> {
  const users: AdminUserSummary[] = [];
  try {
    const snap = await getDocs(query(collection(db, 'users'), limit(50)));
    snap.docs.forEach((docSnap) => {
      const d = docSnap.data();
      users.push({
        uid: docSnap.id,
        displayName: String(d.displayName || 'Pengguna'),
        role: d.role === 'teacher' ? 'teacher' : 'parent',
        createdAt: toYmd(d.createdAt),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }

  const children: ChildProfile[] = [];
  try {
    const snap = await getDocs(query(collection(db, 'children'), limit(50)));
    snap.docs.forEach((docSnap) => {
      const d = docSnap.data();
      const name = String(d.displayName || 'Anak');
      children.push({
        id: docSnap.id,
        parentId: String(d.parentId || ''),
        displayName: name,
        birthYear: clampInt(Number(d.birthYear || 2021), BLUEPRINT_LIMITS.birthYearMin, BLUEPRINT_LIMITS.birthYearMax),
        avatarColor: sanitizeAvatarColor(String(d.avatarColor || '#60A5FA')),
        avatarInitial: clampText(String(d.avatarInitial || name.charAt(0)), 2, 'A').toUpperCase(),
        stars: clampInt(Number(d.stars || 0), 0, BLUEPRINT_LIMITS.starsMax),
        streakDays: clampInt(Number(d.streakDays || 0), 0, 3650),
        totalMinutes: clampInt(Number(d.totalMinutes || 0), 0, 1000000),
        levels: {
          membaca: clampInt(Number(d.levelMembaca || 1), 1, 5),
          menulis: clampInt(Number(d.levelMenulis || 1), 1, 5),
          berhitung: clampInt(Number(d.levelBerhitung || 1), 1, 5),
        },
        createdAt: toYmd(d.createdAt),
        learningPreferences: {
          audioEnabled: true,
          speechRate: 0.9,
          speechVolume: 1,
          dailyMinutesGoal: clampInt(Number(d.dailyMinutesGoal || 15), 5, 60),
        },
        activeStatus: Boolean(d.activeStatus ?? true),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'children');
  }

  const orders: OrderRecord[] = [];
  try {
    const snap = await getDocs(query(collection(db, 'orders'), limit(50)));
    snap.docs.forEach((docSnap) => {
      const d = docSnap.data();
      const gw = d.paymentGateway === 'xendit' ? 'Xendit' : d.paymentGateway === 'gratis' ? 'Gratis' : 'Midtrans';
      orders.push({
        id: docSnap.id,
        customerName: String(d.customerName || 'Pembeli'),
        productTitles: Array.isArray(d.productTitles) ? d.productTitles.map(String) : [],
        subtotal: clampInt(Number(d.subtotal || 0), 0, 50000000),
        discountAmount: clampInt(Number(d.discountAmount || 0), 0, 50000000),
        totalAmount: clampInt(Number(d.totalAmount || 0), 0, 50000000),
        appliedCouponCode: typeof d.appliedCouponCode === 'string' ? d.appliedCouponCode : null,
        status: d.status === 'lunas' || d.status === 'gagal' ? d.status : 'menunggu_pembayaran',
        paymentGateway: gw,
        mode: d.mode === 'live' || d.mode === 'free' ? d.mode : 'preview',
        createdAt: toYmd(d.createdAt),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }

  const licenses: LicenseRecord[] = [];
  try {
    const snap = await getDocs(query(collection(db, 'licenses'), limit(50)));
    snap.docs.forEach((docSnap) => {
      const d = docSnap.data();
      licenses.push({
        id: docSnap.id,
        orderId: String(d.orderId || ''),
        productId: String(d.productId || ''),
        productTitle: String(d.productTitle || ''),
        code: String(d.code || ''),
        accessType: d.accessType === 'premium' ? 'premium' : 'free',
        status: d.status === 'nonaktif' ? 'nonaktif' : 'aktif',
        createdAt: toYmd(d.createdAt),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'licenses');
  }

  const cloudProducts: AdminCloudProductMeta[] = [];
  const cloudCoupons: CouponCode[] = [];
  const cloudLessons: LessonItem[] = [];
  try {
    const [pSnap, cSnap, lSnap] = await Promise.all([
      getDocs(query(collection(db, 'products'), limit(50))),
      getDocs(query(collection(db, 'coupons'), limit(50))),
      getDocs(query(collection(db, 'lessons'), limit(50))),
    ]);
    pSnap.docs.forEach((docSnap) => {
      const d = docSnap.data();
      cloudProducts.push({
        id: docSnap.id,
        title: String(d.title || 'Produk'),
        category: toProductCategory(d.category),
        price: clampInt(Number(d.price || 0), 0, 50000000),
        isPublished: Boolean(d.isPublished),
      });
    });
    cSnap.docs.forEach((docSnap) => {
      const d = docSnap.data();
      cloudCoupons.push({
        code: String(d.code || docSnap.id),
        discountPercent: clampInt(Number(d.discountPercent || 10), 1, 90),
        minSubtotal: clampInt(Number(d.minSubtotal || 0), 0, 50000000),
        description: String(d.description || ''),
        active: Boolean(d.active),
      });
    });
    lSnap.docs.forEach((docSnap) => {
      const d = docSnap.data();
      cloudLessons.push({
        id: docSnap.id,
        title: String(d.title || 'Materi'),
        description: String(d.description || ''),
        moduleType: toModuleType(d.moduleType),
        level: clampInt(Number(d.level || 1), 1, 5),
        stageLabel: String(d.stageLabel || 'Dasar'),
        competency: String(d.competency || ''),
        prerequisiteIds: [],
        estimatedMinutes: clampInt(Number(d.estimatedMinutes || 5), 1, 60),
        isFree: Boolean(d.isFree),
        isPublished: Boolean(d.isPublished),
        exampleItems: Array.isArray(d.exampleItems) ? d.exampleItems.map(String) : [],
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'catalog');
  }

  return {
    users,
    children,
    orders: orders.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    licenses: licenses.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    cloudProducts,
    cloudCoupons: cloudCoupons.sort((a, b) => a.code.localeCompare(b.code)),
    cloudLessons: cloudLessons.sort((a, b) => a.moduleType.localeCompare(b.moduleType) || a.level - b.level),
    cloudProductsCount: cloudProducts.length,
    cloudCouponsCount: cloudCoupons.length,
    cloudLessonsCount: cloudLessons.length,
  };
}

export async function adminSaveProduct(product: DigitalProduct): Promise<void> {
  const id = sanitizeId(product.id, 64);
  try {
    await setDoc(doc(db, 'products', id), {
      id,
      title: clampText(product.title, 120, 'Produk'),
      category: product.category,
      price: clampInt(product.price, 0, 50000000),
      isPublished: Boolean(product.isPublished),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `products/${id}`);
  }
}

export async function adminSaveCoupon(coupon: CouponCode): Promise<void> {
  const code = coupon.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24);
  if (code.length < 3) {
    throw new Error('Kode kupon minimal 3 karakter huruf/angka.');
  }
  try {
    await setDoc(doc(db, 'coupons', code), {
      code,
      discountPercent: clampInt(coupon.discountPercent, 1, 90),
      minSubtotal: clampInt(coupon.minSubtotal, 0, 50000000),
      description: clampText(coupon.description, 180, 'Diskon promo CALISTUNG'),
      active: Boolean(coupon.active),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `coupons/${code}`);
  }
}

export async function adminDeleteCoupon(code: string): Promise<void> {
  const id = code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24);
  try {
    await deleteDoc(doc(db, 'coupons', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `coupons/${id}`);
  }
}

export async function adminSaveLesson(lesson: {
  id: string;
  title: string;
  description: string;
  moduleType: ModuleType;
  level: number;
  stageLabel: string;
  competency: string;
  estimatedMinutes: number;
  isFree: boolean;
  isPublished: boolean;
  exampleItems: string[];
}): Promise<void> {
  const id = sanitizeId(lesson.id, BLUEPRINT_LIMITS.lessonIdMaxLength);
  try {
    await setDoc(doc(db, 'lessons', id), {
      id,
      title: clampText(lesson.title, BLUEPRINT_LIMITS.lessonTitleMaxLength, 'Materi'),
      description: clampText(lesson.description, BLUEPRINT_LIMITS.lessonDescMaxLength, 'Deskripsi materi'),
      moduleType: lesson.moduleType,
      level: clampInt(lesson.level, 1, 5),
      stageLabel: clampText(lesson.stageLabel, BLUEPRINT_LIMITS.lessonStageMaxLength, 'Dasar'),
      competency: clampText(lesson.competency, BLUEPRINT_LIMITS.lessonCompetencyMaxLength, 'Kompetensi dasar'),
      estimatedMinutes: clampInt(lesson.estimatedMinutes, 1, 60),
      isFree: Boolean(lesson.isFree),
      isPublished: Boolean(lesson.isPublished),
      exampleItems: lesson.exampleItems.slice(0, BLUEPRINT_LIMITS.lessonExamplesMax).map((s) => clampText(s, 64, '-')),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `lessons/${id}`);
  }
}

export async function adminUpdateOrderStatus(
  orderId: string,
  status: 'menunggu_pembayaran' | 'lunas' | 'gagal'
): Promise<void> {
  const id = sanitizeId(orderId);
  try {
    await updateDoc(doc(db, 'orders', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${id}`);
  }
}

export async function adminUpdateLicenseStatus(
  licenseId: string,
  status: 'aktif' | 'nonaktif'
): Promise<void> {
  const id = sanitizeId(licenseId);
  try {
    await updateDoc(doc(db, 'licenses', id), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `licenses/${id}`);
  }
}

export async function adminDeleteLesson(lessonId: string): Promise<void> {
  const id = sanitizeId(lessonId, BLUEPRINT_LIMITS.lessonIdMaxLength);
  try {
    await deleteDoc(doc(db, 'lessons', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `lessons/${id}`);
  }
}

export async function adminSeedLessonsBatch(lessons: LessonItem[]): Promise<number> {
  const slice = lessons.slice(0, 10);
  for (const l of slice) {
    await adminSaveLesson(l);
  }
  return slice.length;
}
