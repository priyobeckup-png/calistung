export type UserRole = 'guest' | 'child' | 'parent' | 'admin';

export type ModuleType = 'membaca' | 'menulis' | 'berhitung';

export type MasteryStatus = 'belum_mulai' | 'sedang_belajar' | 'perlu_ulang' | 'dikuasai';

export type ProductCategory = 'aplikasi' | 'worksheet' | 'bundling' | 'guru' | 'gratis';

export interface ChildProfile {
  id: string;
  parentId: string;
  displayName: string;
  birthYear: number;
  avatarColor: string;
  avatarInitial: string;
  stars: number;
  streakDays: number;
  totalMinutes: number;
  levels: Record<ModuleType, number>;
  createdAt: string;
  learningPreferences: {
    audioEnabled: boolean;
    speechRate: number;
    speechVolume: number;
    dailyMinutesGoal: number;
  };
  activeStatus: boolean;
}

export interface LessonItem {
  id: string;
  title: string;
  description: string;
  moduleType: ModuleType;
  level: number;
  stageLabel: string;
  competency: string;
  prerequisiteIds: string[];
  estimatedMinutes: number;
  isFree: boolean;
  isPublished: boolean;
  exampleItems: string[];
}

export interface ProgressRecord {
  id: string;
  childId: string;
  lessonId: string;
  attempts: number;
  correctAnswers: number;
  totalQuestions: number;
  masteryStatus: MasteryStatus;
  completedAt: string | null;
  updatedAt: string;
}

export interface QuizQuestion {
  id: string;
  moduleType: ModuleType;
  level: number;
  prompt: string;
  audioText: string;
  visualCue?: string;
  options: string[];
  correctAnswer: string;
  hint: string;
}

export interface QuizResultRecord {
  id: string;
  childId: string;
  moduleType: ModuleType;
  levelTested: number;
  scorePercent: number;
  correctCount: number;
  totalQuestions: number;
  recommendedLevel: number;
  reason: string;
  createdAt: string;
}

export interface EducationalGame {
  id: string;
  title: string;
  description: string;
  moduleType: ModuleType;
  difficulty: 'Dasar' | 'Menengah' | 'Lanjutan';
  level: number;
  durationMinutes: number;
  isFree: boolean;
  previewKey:
    | 'tebak-huruf'
    | 'cocokkan-gambar'
    | 'susun-suku-kata'
    | 'susun-kata'
    | 'tebak-suara'
    | 'tebalkan-huruf'
    | 'sambungkan-titik'
    | 'puzzle-angka'
    | 'hitung-benda'
    | 'penjumlahan-visual'
    | 'pengurangan-visual'
    | 'urutkan-angka';
}

export interface DigitalProduct {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  category: ProductCategory;
  productType: 'subscription' | 'download' | 'bundle' | 'license';
  accessType: 'free' | 'premium';
  price: number;
  originalPrice: number | null;
  highlights: string[];
  includedItems: string[];
  ageRange: string;
  isFeatured: boolean;
  isPublished: boolean;
  imageUrl?: string;
  accentColor: 'blue' | 'yellow' | 'green' | 'orange' | 'violet';
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface CouponCode {
  code: string;
  discountPercent: number;
  minSubtotal: number;
  description: string;
  active: boolean;
}

export interface OrderRecord {
  id: string;
  customerName: string;
  productTitles: string[];
  subtotal?: number;
  totalAmount: number;
  discountAmount: number;
  appliedCouponCode?: string | null;
  status: 'menunggu_pembayaran' | 'demo_tersimpan' | 'lunas' | 'gagal';
  paymentGateway:
    | 'Midtrans (Belum Aktif)'
    | 'Xendit (Belum Aktif)'
    | 'Midtrans'
    | 'Xendit'
    | 'Gratis';
  mode?: 'free' | 'preview' | 'live';
  redirectUrl?: string;
  createdAt: string;
}

export interface LicenseRecord {
  id: string;
  orderId: string;
  productId: string;
  productTitle: string;
  code: string;
  accessType: 'free' | 'premium';
  status: 'aktif' | 'nonaktif';
  downloadUrl?: string;
  createdAt: string;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  earned: boolean;
  category: ModuleType | 'umum';
}

export interface ActivityLog {
  id: string;
  childId: string;
  childName: string;
  moduleType: ModuleType;
  activityTitle: string;
  resultLabel: string;
  minutesSpent: number;
  timestamp: string;
}

export interface ParentUserDemo {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  childrenCount: number;
  activePlan: string;
  joinedAt: string;
}
