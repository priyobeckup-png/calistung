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
  where,
} from 'firebase/firestore';
import { db } from './config';
import { handleFirestoreError, OperationType } from './errors';
import type {
  ActivityLog,
  ChildProfile,
  LessonItem,
  ModuleType,
  QuizResultRecord,
} from '../../types';
import {
  BLUEPRINT_LIMITS,
  clampInt,
  clampText,
  sanitizeAvatarColor,
  sanitizeId,
  sanitizeLessonIdList,
} from '../../utils/validation';

export interface CloudChildrenBundle {
  children: ChildProfile[];
  completedLessonsByChild: Record<string, string[]>;
  gamesCompletedByChild: Record<string, number>;
  assessmentDoneByChild: Record<string, boolean>;
  activityLogs: ActivityLog[];
  quizHistory: QuizResultRecord[];
}

function formatFirestoreDate(value: unknown, includeTime = false): string {
  const date = value instanceof Timestamp ? value.toDate() : new Date();
  const ymd = date.toISOString().slice(0, 10);
  if (!includeTime) return ymd;
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${ymd} ${hh}:${mm}`;
}

export async function fetchParentChildrenBundle(parentId: string): Promise<CloudChildrenBundle> {
  const childrenPath = 'children';
  let childDocs: Array<{ id: string; data: Record<string, unknown> }> = [];
  try {
    const q = query(
      collection(db, childrenPath),
      where('parentId', '==', parentId),
      limit(20)
    );
    const snap = await getDocs(q);
    childDocs = snap.docs.map((d) => ({ id: d.id, data: d.data() as Record<string, unknown> }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, childrenPath);
  }

  const children: ChildProfile[] = [];
  const completedLessonsByChild: Record<string, string[]> = {};
  const gamesCompletedByChild: Record<string, number> = {};
  const assessmentDoneByChild: Record<string, boolean> = {};
  const activityLogs: ActivityLog[] = [];
  const quizHistory: QuizResultRecord[] = [];

  for (const { id, data } of childDocs) {
    const displayName = clampText(String(data.displayName || 'Anak'), BLUEPRINT_LIMITS.childNameMaxLength, 'Anak');
    const child: ChildProfile = {
      id,
      parentId: String(data.parentId || parentId),
      displayName,
      birthYear: clampInt(Number(data.birthYear || 2021), BLUEPRINT_LIMITS.birthYearMin, BLUEPRINT_LIMITS.birthYearMax),
      avatarColor: sanitizeAvatarColor(String(data.avatarColor || '#60A5FA')),
      avatarInitial: clampText(String(data.avatarInitial || displayName.charAt(0)), 2, 'A').toUpperCase(),
      stars: clampInt(Number(data.stars || 0), 0, BLUEPRINT_LIMITS.starsMax),
      streakDays: clampInt(Number(data.streakDays || 0), 0, 3650),
      totalMinutes: clampInt(Number(data.totalMinutes || 0), 0, 1000000),
      levels: {
        membaca: clampInt(Number(data.levelMembaca || 1), 1, 5),
        menulis: clampInt(Number(data.levelMenulis || 1), 1, 5),
        berhitung: clampInt(Number(data.levelBerhitung || 1), 1, 5),
      },
      createdAt: formatFirestoreDate(data.createdAt, false),
      learningPreferences: {
        audioEnabled: true,
        speechRate: 0.9,
        speechVolume: 1,
        dailyMinutesGoal: clampInt(Number(data.dailyMinutesGoal || 15), 5, 60),
      },
      activeStatus: Boolean(data.activeStatus ?? true),
    };
    children.push(child);
    completedLessonsByChild[id] = Array.isArray(data.completedLessonIds)
      ? sanitizeLessonIdList(data.completedLessonIds.map(String))
      : [];
    gamesCompletedByChild[id] = clampInt(Number(data.gamesCompletedCount || 0), 0, 100000);
    assessmentDoneByChild[id] = Boolean(data.assessmentDone);

    // Fetch latest bounded activity logs for this child (sorted client-side to avoid composite index requirement)
    const logsPath = `children/${id}/activityLogs`;
    try {
      const logsQ = query(
        collection(db, 'children', id, 'activityLogs'),
        where('parentId', '==', parentId),
        limit(30)
      );
      const logsSnap = await getDocs(logsQ);
      logsSnap.docs.forEach((docSnap) => {
        const l = docSnap.data();
        activityLogs.push({
          id: docSnap.id,
          childId: id,
          childName: String(l.childName || displayName),
          moduleType: (['membaca', 'menulis', 'berhitung'].includes(String(l.moduleType))
            ? l.moduleType
            : 'membaca') as ModuleType,
          activityTitle: String(l.activityTitle || ''),
          resultLabel: String(l.resultLabel || ''),
          minutesSpent: clampInt(Number(l.minutesSpent || 0), 0, BLUEPRINT_LIMITS.minutesMax),
          timestamp: formatFirestoreDate(l.createdAt, true),
        });
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, logsPath);
    }

    // Fetch latest bounded quiz results for this child (sorted client-side)
    const quizPath = `children/${id}/quizResults`;
    try {
      const quizQ = query(
        collection(db, 'children', id, 'quizResults'),
        where('parentId', '==', parentId),
        limit(20)
      );
      const quizSnap = await getDocs(quizQ);
      quizSnap.docs.forEach((docSnap) => {
        const qd = docSnap.data();
        quizHistory.push({
          id: docSnap.id,
          childId: id,
          moduleType: (['membaca', 'menulis', 'berhitung'].includes(String(qd.moduleType))
            ? qd.moduleType
            : 'membaca') as ModuleType,
          levelTested: clampInt(Number(qd.levelTested || 1), 1, 5),
          scorePercent: clampInt(Number(qd.scorePercent || 0), 0, 100),
          correctCount: clampInt(Number(qd.correctCount || 0), 0, 100),
          totalQuestions: clampInt(Number(qd.totalQuestions || 1), 1, 100),
          recommendedLevel: clampInt(Number(qd.recommendedLevel || 1), 1, 5),
          reason: String(qd.reason || ''),
          createdAt: formatFirestoreDate(qd.createdAt, false),
        });
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, quizPath);
    }
  }

  activityLogs.sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1));
  quizHistory.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  return {
    children,
    completedLessonsByChild,
    gamesCompletedByChild,
    assessmentDoneByChild,
    activityLogs,
    quizHistory,
  };
}

export async function createCloudChildProfile(
  parentId: string,
  child: {
    id?: string;
    displayName: string;
    birthYear: number;
    avatarColor: string;
    dailyMinutesGoal: number;
    stars?: number;
    streakDays?: number;
    totalMinutes?: number;
    levels?: Record<ModuleType, number>;
    completedLessonIds?: string[];
    gamesCompletedCount?: number;
    assessmentDone?: boolean;
  }
): Promise<ChildProfile> {
  const childId = sanitizeId(child.id || `child-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
  const displayName = clampText(child.displayName, BLUEPRINT_LIMITS.childNameMaxLength, 'Anak');
  const avatarInitial = displayName.charAt(0).toUpperCase() || 'A';
  const avatarColor = sanitizeAvatarColor(child.avatarColor);
  const birthYear = clampInt(child.birthYear, BLUEPRINT_LIMITS.birthYearMin, BLUEPRINT_LIMITS.birthYearMax);
  const dailyMinutesGoal = clampInt(child.dailyMinutesGoal, BLUEPRINT_LIMITS.dailyGoalMin, BLUEPRINT_LIMITS.dailyGoalMax);
  const levels = {
    membaca: clampInt(child.levels?.membaca ?? 1, 1, 5),
    menulis: clampInt(child.levels?.menulis ?? 1, 1, 5),
    berhitung: clampInt(child.levels?.berhitung ?? 1, 1, 5),
  };

  const path = `children/${childId}`;
  try {
    await setDoc(doc(db, 'children', childId), {
      parentId,
      displayName,
      birthYear,
      avatarColor,
      avatarInitial,
      stars: clampInt(child.stars ?? 0, 0, BLUEPRINT_LIMITS.starsMax),
      streakDays: clampInt(child.streakDays ?? 0, 0, 3650),
      totalMinutes: clampInt(child.totalMinutes ?? 0, 0, 1000000),
      levelMembaca: levels.membaca,
      levelMenulis: levels.menulis,
      levelBerhitung: levels.berhitung,
      dailyMinutesGoal,
      completedLessonIds: sanitizeLessonIdList(child.completedLessonIds ?? []),
      gamesCompletedCount: clampInt(child.gamesCompletedCount ?? 0, 0, 100000),
      assessmentDone: Boolean(child.assessmentDone ?? false),
      activeStatus: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    id: childId,
    parentId,
    displayName,
    birthYear,
    avatarColor,
    avatarInitial,
    stars: clampInt(child.stars ?? 0, 0, BLUEPRINT_LIMITS.starsMax),
    streakDays: clampInt(child.streakDays ?? 0, 0, 3650),
    totalMinutes: clampInt(child.totalMinutes ?? 0, 0, 1000000),
    levels,
    createdAt: new Date().toISOString().slice(0, 10),
    learningPreferences: {
      audioEnabled: true,
      speechRate: 0.9,
      speechVolume: 1,
      dailyMinutesGoal,
    },
    activeStatus: true,
  };
}

export async function updateCloudChildInfo(
  childId: string,
  patch: {
    displayName?: string;
    birthYear?: number;
    avatarColor?: string;
    dailyMinutesGoal?: number;
    activeStatus?: boolean;
  }
): Promise<void> {
  const path = `children/${childId}`;
  const updateData: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (patch.displayName !== undefined) {
    const clean = clampText(patch.displayName, BLUEPRINT_LIMITS.childNameMaxLength, 'Anak');
    updateData.displayName = clean;
    updateData.avatarInitial = clean.charAt(0).toUpperCase();
  }
  if (patch.birthYear !== undefined) {
    updateData.birthYear = clampInt(patch.birthYear, BLUEPRINT_LIMITS.birthYearMin, BLUEPRINT_LIMITS.birthYearMax);
  }
  if (patch.avatarColor !== undefined) {
    updateData.avatarColor = sanitizeAvatarColor(patch.avatarColor);
  }
  if (patch.dailyMinutesGoal !== undefined) {
    updateData.dailyMinutesGoal = clampInt(patch.dailyMinutesGoal, BLUEPRINT_LIMITS.dailyGoalMin, BLUEPRINT_LIMITS.dailyGoalMax);
  }
  if (patch.activeStatus !== undefined) {
    updateData.activeStatus = Boolean(patch.activeStatus);
  }
  try {
    await updateDoc(doc(db, 'children', childId), updateData);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateCloudChildProgress(
  childId: string,
  patch: {
    stars?: number;
    streakDays?: number;
    totalMinutes?: number;
    levels?: Record<ModuleType, number>;
    completedLessonIds?: string[];
    gamesCompletedCount?: number;
    assessmentDone?: boolean;
  }
): Promise<void> {
  const path = `children/${childId}`;
  const updateData: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (patch.stars !== undefined) updateData.stars = clampInt(patch.stars, 0, BLUEPRINT_LIMITS.starsMax);
  if (patch.streakDays !== undefined) updateData.streakDays = clampInt(patch.streakDays, 0, 3650);
  if (patch.totalMinutes !== undefined) updateData.totalMinutes = clampInt(patch.totalMinutes, 0, 1000000);
  if (patch.levels !== undefined) {
    updateData.levelMembaca = clampInt(patch.levels.membaca, 1, 5);
    updateData.levelMenulis = clampInt(patch.levels.menulis, 1, 5);
    updateData.levelBerhitung = clampInt(patch.levels.berhitung, 1, 5);
  }
  if (patch.completedLessonIds !== undefined) {
    updateData.completedLessonIds = sanitizeLessonIdList(patch.completedLessonIds);
  }
  if (patch.gamesCompletedCount !== undefined) {
    updateData.gamesCompletedCount = clampInt(patch.gamesCompletedCount, 0, 100000);
  }
  if (patch.assessmentDone !== undefined) {
    updateData.assessmentDone = Boolean(patch.assessmentDone);
  }
  try {
    await updateDoc(doc(db, 'children', childId), updateData);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudChildProfile(childId: string): Promise<void> {
  const path = `children/${childId}`;
  try {
    await deleteDoc(doc(db, 'children', childId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function addCloudActivityLog(
  parentId: string,
  childId: string,
  log: Omit<ActivityLog, 'id' | 'childId' | 'timestamp'>
): Promise<void> {
  const logId = sanitizeId(`act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
  const path = `children/${childId}/activityLogs/${logId}`;
  try {
    await setDoc(doc(db, 'children', childId, 'activityLogs', logId), {
      parentId,
      childId,
      childName: clampText(log.childName, BLUEPRINT_LIMITS.childNameMaxLength, 'Anak'),
      moduleType: log.moduleType,
      activityTitle: clampText(log.activityTitle, BLUEPRINT_LIMITS.activityTitleMaxLength, 'Latihan'),
      resultLabel: clampText(log.resultLabel, BLUEPRINT_LIMITS.resultLabelMaxLength, 'Selesai'),
      minutesSpent: clampInt(log.minutesSpent, 0, BLUEPRINT_LIMITS.minutesMax),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function addCloudQuizResult(
  parentId: string,
  childId: string,
  record: Omit<QuizResultRecord, 'id' | 'childId' | 'createdAt'>
): Promise<void> {
  const resultId = sanitizeId(`qr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
  const path = `children/${childId}/quizResults/${resultId}`;
  try {
    await setDoc(doc(db, 'children', childId, 'quizResults', resultId), {
      parentId,
      childId,
      moduleType: record.moduleType,
      levelTested: clampInt(record.levelTested, 1, 5),
      scorePercent: clampInt(record.scorePercent, 0, 100),
      correctCount: clampInt(record.correctCount, 0, 100),
      totalQuestions: clampInt(record.totalQuestions, 1, 100),
      recommendedLevel: clampInt(record.recommendedLevel, 1, 5),
      reason: clampText(record.reason, BLUEPRINT_LIMITS.reasonMaxLength, 'Selesai'),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function publishLessonsCatalogToCloud(lessons: LessonItem[]): Promise<number> {
  const batchSlice = lessons.slice(0, 10);
  let count = 0;
  for (const lesson of batchSlice) {
    const lessonId = sanitizeId(lesson.id, BLUEPRINT_LIMITS.lessonIdMaxLength);
    const path = `lessons/${lessonId}`;
    try {
      await setDoc(doc(db, 'lessons', lessonId), {
        id: lessonId,
        title: clampText(lesson.title, BLUEPRINT_LIMITS.lessonTitleMaxLength, 'Materi'),
        description: clampText(lesson.description, BLUEPRINT_LIMITS.lessonDescMaxLength, 'Materi belajar'),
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
      count += 1;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }
  return count;
}

export async function saveCloudOrder(
  userId: string,
  order: {
    id: string;
    customerName: string;
    productTitles: string[];
    subtotal: number;
    discountAmount: number;
    totalAmount: number;
    appliedCouponCode?: string | null;
    status: 'menunggu_pembayaran' | 'lunas' | 'gagal';
    paymentGateway: 'midtrans' | 'xendit' | 'gratis';
    mode: 'free' | 'preview' | 'live';
  }
): Promise<void> {
  const orderId = sanitizeId(order.id);
  const path = `orders/${orderId}`;
  const isFree = order.totalAmount === 0;
  try {
    await setDoc(doc(db, 'orders', orderId), {
      userId,
      customerName: clampText(order.customerName, 80, 'Pembeli'),
      productTitles: order.productTitles.slice(0, 20).map((t) => clampText(t, 120, 'Produk')),
      subtotal: clampInt(order.subtotal, 0, 50000000),
      discountAmount: clampInt(order.discountAmount, 0, 50000000),
      totalAmount: clampInt(order.totalAmount, 0, 50000000),
      ...(order.appliedCouponCode ? { appliedCouponCode: clampText(order.appliedCouponCode, 32) } : {}),
      status: isFree ? 'lunas' : 'menunggu_pembayaran',
      paymentGateway: isFree ? 'gratis' : order.paymentGateway,
      mode: order.mode,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveFreeCloudLicense(
  userId: string,
  license: {
    orderId: string;
    productId: string;
    productTitle: string;
    code: string;
  }
): Promise<void> {
  const licenseId = sanitizeId(`lic-${license.orderId}-${license.productId}`);
  const path = `licenses/${licenseId}`;
  try {
    await setDoc(doc(db, 'licenses', licenseId), {
      userId,
      orderId: sanitizeId(license.orderId),
      productId: sanitizeId(license.productId, 64),
      productTitle: clampText(license.productTitle, 100, 'CALISTUNG Free'),
      code: license.code,
      accessType: 'free',
      status: 'aktif',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchUserOrdersAndLicenses(userId: string): Promise<{
  orders: Array<{
    id: string;
    customerName: string;
    productTitles: string[];
    subtotal: number;
    discountAmount: number;
    totalAmount: number;
    appliedCouponCode: string | null;
    status: 'menunggu_pembayaran' | 'lunas' | 'gagal';
    paymentGateway: 'Midtrans' | 'Xendit' | 'Gratis';
    mode: 'free' | 'preview' | 'live';
    createdAt: string;
  }>;
  licenses: Array<{
    id: string;
    orderId: string;
    productId: string;
    productTitle: string;
    code: string;
    accessType: 'free' | 'premium';
    status: 'aktif' | 'nonaktif';
    createdAt: string;
  }>;
}> {
  const orders: Array<{
    id: string;
    customerName: string;
    productTitles: string[];
    subtotal: number;
    discountAmount: number;
    totalAmount: number;
    appliedCouponCode: string | null;
    status: 'menunggu_pembayaran' | 'lunas' | 'gagal';
    paymentGateway: 'Midtrans' | 'Xendit' | 'Gratis';
    mode: 'free' | 'preview' | 'live';
    createdAt: string;
  }> = [];

  try {
    const oq = query(collection(db, 'orders'), where('userId', '==', userId), limit(30));
    const snap = await getDocs(oq);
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
        createdAt: formatFirestoreDate(d.createdAt, false),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }

  const licenses: Array<{
    id: string;
    orderId: string;
    productId: string;
    productTitle: string;
    code: string;
    accessType: 'free' | 'premium';
    status: 'aktif' | 'nonaktif';
    createdAt: string;
  }> = [];

  try {
    const lq = query(collection(db, 'licenses'), where('userId', '==', userId), limit(30));
    const snap = await getDocs(lq);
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
        createdAt: formatFirestoreDate(d.createdAt, false),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'licenses');
  }

  orders.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  licenses.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  return { orders, licenses };
}
