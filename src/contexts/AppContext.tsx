import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  DEMO_ACTIVITY_LOGS,
  DEMO_CHILDREN,
  DEMO_COUPONS,
  DEMO_ORDERS,
  DEMO_PRODUCTS,
  DEMO_QUIZ_HISTORY,
} from '../constants/demoData';
import type {
  ActivityLog,
  CartItem,
  ChildProfile,
  DigitalProduct,
  LicenseRecord,
  ModuleType,
  OrderRecord,
  QuizResultRecord,
  UserRole,
} from '../types';
import { calculateCartTotals, type CartTotals } from '../utils/format';
import { loadLocalState, saveLocalState } from '../utils/storage';
import { clampInt, clampText, sanitizeAvatarColor, sanitizeLessonIdList } from '../utils/validation';
import { auth } from '../services/firebase/config';
import {
  checkIsAdminUser,
  ensureUserDocuments,
  signInWithGoogle as firebaseSignInWithGoogle,
  signOutFromFirebase,
  type CloudUserProfile,
} from '../services/firebase/authService';
import {
  addCloudActivityLog,
  addCloudQuizResult,
  createCloudChildProfile,
  deleteCloudChildProfile,
  fetchParentChildrenBundle,
  fetchUserOrdersAndLicenses,
  saveCloudOrder,
  saveFreeCloudLicense,
  updateCloudChildInfo,
  updateCloudChildProgress,
} from '../services/firebase/firestoreService';
import { isQuotaExceededError } from '../services/firebase/errors';
import { submitServerOrder, type GatewayChoice } from '../services/paymentService';

interface AudioSettings {
  enabled: boolean;
  rate: number;
  volume: number;
  voiceName?: string;
}

interface PersistedLearningState {
  childrenList: ChildProfile[];
  activeChildId: string;
  completedLessonsByChild: Record<string, string[]>;
  gamesCompletedByChild: Record<string, number>;
  assessmentDoneByChild: Record<string, boolean>;
  quizHistory: QuizResultRecord[];
  activityLogs: ActivityLog[];
  audioSettings: AudioSettings;
  orders: OrderRecord[];
}

const DEFAULT_PERSISTED: PersistedLearningState = {
  childrenList: DEMO_CHILDREN,
  activeChildId: DEMO_CHILDREN[0].id,
  completedLessonsByChild: {
    'child-nadia': ['read-1', 'read-2', 'write-1', 'count-1'],
    'child-raka': ['read-1'],
  },
  gamesCompletedByChild: {
    'child-nadia': 2,
    'child-raka': 1,
  },
  assessmentDoneByChild: {},
  quizHistory: DEMO_QUIZ_HISTORY,
  activityLogs: DEMO_ACTIVITY_LOGS,
  audioSettings: {
    enabled: true,
    rate: 0.9,
    volume: 1,
  },
  orders: DEMO_ORDERS,
};

interface AppContextValue {
  // Auth & Cloud Sync (Phase 3)
  authReady: boolean;
  user: User | null;
  userProfile: CloudUserProfile | null;
  isAdmin: boolean;
  cloudSyncEnabled: boolean;
  cloudLoading: boolean;
  cloudError: string | null;
  cloudChildrenCount: number;
  clearCloudError: () => void;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  refreshCloudData: () => Promise<void>;
  importDemoChildrenToCloud: () => Promise<void>;

  demoRole: UserRole;
  setDemoRole: (role: UserRole) => void;

  childrenList: ChildProfile[];
  activeChildId: string;
  activeChild: ChildProfile;
  setActiveChildId: (id: string) => void;
  addChildProfile: (input: {
    displayName: string;
    birthYear: number;
    avatarColor: string;
    dailyMinutesGoal: number;
  }) => Promise<void>;
  updateChildProfile: (
    id: string,
    patch: Partial<
      Pick<ChildProfile, 'displayName' | 'birthYear' | 'avatarColor' | 'levels' | 'learningPreferences'>
    >
  ) => Promise<void>;
  deleteChildProfile: (id: string) => Promise<void>;
  awardChildStars: (
    childId: string,
    starsToAdd: number,
    activity?: Omit<ActivityLog, 'id' | 'timestamp'>
  ) => void;

  // Phase 2 learning progress
  completedLessonsByChild: Record<string, string[]>;
  markLessonCompleted: (childId: string, lessonId: string, moduleType: ModuleType, title: string) => void;
  gamesCompletedByChild: Record<string, number>;
  recordGameCompleted: (
    childId: string,
    gameTitle: string,
    moduleType: ModuleType,
    minutesSpent: number
  ) => void;
  assessmentDoneByChild: Record<string, boolean>;
  applyInitialAssessment: (
    childId: string,
    levels: Record<ModuleType, number>,
    reason: string,
    skipped?: boolean
  ) => void;

  quizHistory: QuizResultRecord[];
  addQuizResult: (record: Omit<QuizResultRecord, 'id' | 'createdAt'>) => void;
  activityLogs: ActivityLog[];

  // Store & cart (local until Phase 4)
  products: DigitalProduct[];
  updateProductPrice: (productId: string, newPrice: number) => void;
  toggleProductPublished: (productId: string) => void;
  cart: CartItem[];
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  couponInput: string;
  setCouponInput: (value: string) => void;
  cartTotals: CartTotals;
  orders: OrderRecord[];
  licenses: LicenseRecord[];
  createDemoOrder: (customerName: string) => OrderRecord | null;
  checkoutServerOrder: (input: {
    customerName: string;
    gateway: GatewayChoice;
  }) => Promise<
    | { ok: true; order: OrderRecord; licenses: LicenseRecord[]; notice?: string }
    | { ok: false; error: string }
  >;

  audioSettings: AudioSettings;
  setAudioSettings: (patch: Partial<AudioSettings>) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = useMemo(() => loadLocalState<PersistedLearningState>(DEFAULT_PERSISTED), []);

  // Auth & Cloud State
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<CloudUserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [cloudLoading, setCloudLoading] = useState(false);
  const [cloudError, setCloudError] = useState<string | null>(null);
  const [cloudChildren, setCloudChildren] = useState<ChildProfile[]>([]);

  // Local / Demo State
  const [demoRole, setDemoRole] = useState<UserRole>('guest');
  const [localChildren, setLocalChildren] = useState<ChildProfile[]>(
    initial.childrenList.length > 0 ? initial.childrenList : DEMO_CHILDREN
  );
  const [activeChildId, setActiveChildId] = useState<string>(initial.activeChildId);
  const [completedLessonsByChild, setCompletedLessonsByChild] = useState<Record<string, string[]>>(
    initial.completedLessonsByChild
  );
  const [gamesCompletedByChild, setGamesCompletedByChild] = useState<Record<string, number>>(
    initial.gamesCompletedByChild
  );
  const [assessmentDoneByChild, setAssessmentDoneByChild] = useState<Record<string, boolean>>(
    initial.assessmentDoneByChild
  );
  const [quizHistory, setQuizHistory] = useState<QuizResultRecord[]>(initial.quizHistory);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(initial.activityLogs);

  const [cloudCompletedByChild, setCloudCompletedByChild] = useState<Record<string, string[]>>({});
  const [cloudGamesByChild, setCloudGamesByChild] = useState<Record<string, number>>({});
  const [cloudAssessmentByChild, setCloudAssessmentByChild] = useState<Record<string, boolean>>({});
  const [cloudQuizHistory, setCloudQuizHistory] = useState<QuizResultRecord[]>([]);
  const [cloudActivityLogs, setCloudActivityLogs] = useState<ActivityLog[]>([]);

  const [products, setProducts] = useState<DigitalProduct[]>(DEMO_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setCartOpen] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [orders, setOrders] = useState<OrderRecord[]>(initial.orders);
  const [licenses, setLicenses] = useState<LicenseRecord[]>([]);
  const [cloudOrders, setCloudOrders] = useState<OrderRecord[]>([]);
  const [cloudLicenses, setCloudLicenses] = useState<LicenseRecord[]>([]);
  const [audioSettings, setAudioSettingsState] = useState<AudioSettings>(initial.audioSettings);

  const cloudSyncEnabled = Boolean(user && authReady);

  const formatCloudError = (err: unknown): string => {
    if (isQuotaExceededError(err)) {
      return 'Kuota harian database gratis telah tercapai. Kuota akan direset besok (00:00 Pacific).';
    }
    if (err instanceof Error) {
      try {
        const parsed = JSON.parse(err.message) as { error?: string };
        if (parsed.error) return `Kendala sinkronisasi cloud: ${parsed.error}`;
      } catch {
        return `Kendala sinkronisasi cloud: ${err.message}`;
      }
    }
    return 'Gagal terhubung ke Firebase. Coba beberapa saat lagi.';
  };

  const loadUserCloudData = useCallback(async (firebaseUser: User) => {
    setCloudLoading(true);
    setCloudError(null);
    try {
      const [profile, adminFlag, bundle, commerce] = await Promise.all([
        ensureUserDocuments(firebaseUser, true),
        checkIsAdminUser(firebaseUser),
        fetchParentChildrenBundle(firebaseUser.uid),
        fetchUserOrdersAndLicenses(firebaseUser.uid),
      ]);
      setUserProfile(profile);
      setIsAdmin(adminFlag);
      setDemoRole(adminFlag ? 'admin' : profile.role === 'teacher' ? 'parent' : 'parent');
      setCloudChildren(bundle.children);
      setCloudCompletedByChild(bundle.completedLessonsByChild);
      setCloudGamesByChild(bundle.gamesCompletedByChild);
      setCloudAssessmentByChild(bundle.assessmentDoneByChild);
      setCloudActivityLogs(bundle.activityLogs);
      setCloudQuizHistory(bundle.quizHistory);
      setCloudOrders(commerce.orders);
      setCloudLicenses(commerce.licenses);
      if (bundle.children.length > 0) {
        setActiveChildId((prev) =>
          bundle.children.some((c) => c.id === prev) ? prev : bundle.children[0].id
        );
      }
    } catch (err) {
      setCloudError(formatCloudError(err));
    } finally {
      setCloudLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        void loadUserCloudData(firebaseUser);
      } else {
        setUserProfile(null);
        setIsAdmin(false);
        setCloudChildren([]);
        setCloudCompletedByChild({});
        setCloudGamesByChild({});
        setCloudAssessmentByChild({});
        setCloudQuizHistory([]);
        setCloudActivityLogs([]);
        setCloudOrders([]);
        setCloudLicenses([]);
        setCloudError(null);
        setActiveChildId((prev) =>
          localChildren.some((c) => c.id === prev) ? prev : localChildren[0].id
        );
      }
    });
    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadUserCloudData]);

  // Persist local demo state only (and audio/orders preferences)
  useEffect(() => {
    saveLocalState<PersistedLearningState>({
      childrenList: localChildren,
      activeChildId: cloudSyncEnabled ? initial.activeChildId : activeChildId,
      completedLessonsByChild,
      gamesCompletedByChild,
      assessmentDoneByChild,
      quizHistory,
      activityLogs,
      audioSettings,
      orders,
    });
  }, [
    localChildren,
    activeChildId,
    completedLessonsByChild,
    gamesCompletedByChild,
    assessmentDoneByChild,
    quizHistory,
    activityLogs,
    audioSettings,
    orders,
    cloudSyncEnabled,
    initial.activeChildId,
  ]);

  const effectiveChildrenList = useMemo(() => {
    if (cloudSyncEnabled && cloudChildren.length > 0) return cloudChildren;
    return localChildren;
  }, [cloudSyncEnabled, cloudChildren, localChildren]);

  const effectiveCompletedMap = cloudSyncEnabled && cloudChildren.length > 0
    ? cloudCompletedByChild
    : completedLessonsByChild;
  const effectiveGamesMap = cloudSyncEnabled && cloudChildren.length > 0
    ? cloudGamesByChild
    : gamesCompletedByChild;
  const effectiveAssessmentMap = cloudSyncEnabled && cloudChildren.length > 0
    ? cloudAssessmentByChild
    : assessmentDoneByChild;
  const effectiveQuizHistory = cloudSyncEnabled && cloudChildren.length > 0
    ? cloudQuizHistory
    : quizHistory;
  const effectiveActivityLogs = cloudSyncEnabled && cloudChildren.length > 0
    ? cloudActivityLogs
    : activityLogs;

  const activeChild = useMemo(
    () => effectiveChildrenList.find((c) => c.id === activeChildId) || effectiveChildrenList[0],
    [effectiveChildrenList, activeChildId]
  );

  const isOwnedCloudChild = (childId: string) =>
    Boolean(user && cloudChildren.some((c) => c.id === childId));

  const cartTotals = useMemo(
    () => calculateCartTotals(cart, products, couponInput, DEMO_COUPONS),
    [cart, products, couponInput]
  );

  const signInWithGoogle = async () => {
    setCloudError(null);
    await firebaseSignInWithGoogle();
  };

  const signOutUser = async () => {
    setCloudError(null);
    await signOutFromFirebase();
    setDemoRole('guest');
  };

  const refreshCloudData = async () => {
    if (user) {
      await loadUserCloudData(user);
    }
  };

  const importDemoChildrenToCloud = async () => {
    if (!user) return;
    setCloudLoading(true);
    setCloudError(null);
    try {
      const sample = localChildren.slice(0, 2);
      const created: ChildProfile[] = [];
      for (const c of sample) {
        const docChild = await createCloudChildProfile(user.uid, {
          displayName: c.displayName,
          birthYear: c.birthYear,
          avatarColor: c.avatarColor,
          dailyMinutesGoal: c.learningPreferences.dailyMinutesGoal,
          stars: c.stars,
          streakDays: c.streakDays,
          totalMinutes: c.totalMinutes,
          levels: c.levels,
          completedLessonIds: completedLessonsByChild[c.id] || [],
          gamesCompletedCount: gamesCompletedByChild[c.id] || 0,
          assessmentDone: Boolean(assessmentDoneByChild[c.id]),
        });
        created.push(docChild);
      }
      if (created.length > 0) {
        await loadUserCloudData(user);
        setActiveChildId(created[0].id);
      }
    } catch (err) {
      setCloudError(formatCloudError(err));
    } finally {
      setCloudLoading(false);
    }
  };

  const appendLocalActivity = (activity: Omit<ActivityLog, 'id' | 'timestamp'>) => {
    const now = new Date();
    const timestamp = `${now.toISOString().slice(0, 10)} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const entry: ActivityLog = {
      ...activity,
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp,
    };
    setActivityLogs((prev) => [entry, ...prev]);
    return entry;
  };

  const addChildProfile: AppContextValue['addChildProfile'] = async (input) => {
    const cleanName = clampText(input.displayName, 40);
    if (!cleanName) return;

    if (user) {
      setCloudError(null);
      try {
        const created = await createCloudChildProfile(user.uid, {
          displayName: cleanName,
          birthYear: input.birthYear,
          avatarColor: sanitizeAvatarColor(input.avatarColor),
          dailyMinutesGoal: input.dailyMinutesGoal,
        });
        setCloudChildren((prev) => [...prev, created]);
        setCloudCompletedByChild((prev) => ({ ...prev, [created.id]: [] }));
        setCloudGamesByChild((prev) => ({ ...prev, [created.id]: 0 }));
        setCloudAssessmentByChild((prev) => ({ ...prev, [created.id]: false }));
        setActiveChildId(created.id);
      } catch (err) {
        setCloudError(formatCloudError(err));
      }
      return;
    }

    const newChild: ChildProfile = {
      id: `child-${Date.now()}`,
      parentId: 'parent-demo-1',
      displayName: cleanName,
      birthYear: input.birthYear,
      avatarColor: sanitizeAvatarColor(input.avatarColor),
      avatarInitial: cleanName.charAt(0).toUpperCase(),
      stars: 0,
      streakDays: 0,
      totalMinutes: 0,
      levels: { membaca: 1, menulis: 1, berhitung: 1 },
      createdAt: new Date().toISOString().slice(0, 10),
      learningPreferences: {
        audioEnabled: true,
        speechRate: 0.9,
        speechVolume: 1,
        dailyMinutesGoal: clampInt(input.dailyMinutesGoal, 5, 60),
      },
      activeStatus: true,
    };
    setLocalChildren((prev) => [...prev, newChild]);
    setActiveChildId(newChild.id);
  };

  const updateChildProfile: AppContextValue['updateChildProfile'] = async (id, patch) => {
    if (isOwnedCloudChild(id)) {
      setCloudError(null);
      const target = cloudChildren.find((c) => c.id === id);
      if (!target) return;

      const hasInfoPatch =
        patch.displayName !== undefined ||
        patch.birthYear !== undefined ||
        patch.avatarColor !== undefined ||
        patch.learningPreferences?.dailyMinutesGoal !== undefined;
      const hasLevelPatch = patch.levels !== undefined;

      try {
        if (hasInfoPatch) {
          await updateCloudChildInfo(id, {
            displayName: patch.displayName,
            birthYear: patch.birthYear,
            avatarColor: patch.avatarColor,
            dailyMinutesGoal: patch.learningPreferences?.dailyMinutesGoal,
          });
        }
        if (hasLevelPatch && patch.levels) {
          await updateCloudChildProgress(id, { levels: patch.levels });
        }
        setCloudChildren((prev) =>
          prev.map((c) => {
            if (c.id !== id) return c;
            const displayName = patch.displayName ? clampText(patch.displayName, 40, c.displayName) : c.displayName;
            return {
              ...c,
              ...patch,
              displayName,
              avatarInitial: displayName.charAt(0).toUpperCase(),
            };
          })
        );
      } catch (err) {
        setCloudError(formatCloudError(err));
      }
      return;
    }

    setLocalChildren((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const displayName = patch.displayName ? clampText(patch.displayName, 40, c.displayName) : c.displayName;
        return {
          ...c,
          ...patch,
          displayName,
          avatarInitial: displayName.charAt(0).toUpperCase(),
        };
      })
    );
  };

  const deleteChildProfile: AppContextValue['deleteChildProfile'] = async (id) => {
    if (isOwnedCloudChild(id)) {
      setCloudError(null);
      try {
        await deleteCloudChildProfile(id);
        setCloudChildren((prev) => {
          const next = prev.filter((c) => c.id !== id);
          if (activeChildId === id) {
            setActiveChildId(next[0]?.id || localChildren[0].id);
          }
          return next;
        });
      } catch (err) {
        setCloudError(formatCloudError(err));
      }
      return;
    }

    setLocalChildren((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.filter((c) => c.id !== id);
      if (activeChildId === id) setActiveChildId(next[0].id);
      return next;
    });
  };

  const awardChildStars: AppContextValue['awardChildStars'] = (childId, starsToAdd, activity) => {
    const safeStars = Math.max(0, Math.round(starsToAdd));
    if (isOwnedCloudChild(childId) && user) {
      const target = cloudChildren.find((c) => c.id === childId);
      if (!target) return;
      const nextStars = target.stars + safeStars;
      const nextMinutes = target.totalMinutes + (activity?.minutesSpent ?? 0);
      setCloudChildren((prev) =>
        prev.map((c) =>
          c.id === childId ? { ...c, stars: nextStars, totalMinutes: nextMinutes } : c
        )
      );
      void updateCloudChildProgress(childId, {
        stars: nextStars,
        totalMinutes: nextMinutes,
      }).catch((err) => setCloudError(formatCloudError(err)));

      if (activity) {
        const now = new Date();
        const timestamp = `${now.toISOString().slice(0, 10)} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        setCloudActivityLogs((prev) => [
          { ...activity, id: `act-tmp-${Date.now()}`, timestamp },
          ...prev,
        ]);
        void addCloudActivityLog(user.uid, childId, {
          childName: activity.childName,
          moduleType: activity.moduleType,
          activityTitle: activity.activityTitle,
          resultLabel: activity.resultLabel,
          minutesSpent: activity.minutesSpent,
        }).catch((err) => setCloudError(formatCloudError(err)));
      }
      return;
    }

    setLocalChildren((prev) =>
      prev.map((c) =>
        c.id === childId
          ? {
              ...c,
              stars: c.stars + safeStars,
              totalMinutes: c.totalMinutes + (activity?.minutesSpent ?? 0),
            }
          : c
      )
    );
    if (activity) appendLocalActivity(activity);
  };

  const markLessonCompleted: AppContextValue['markLessonCompleted'] = (
    childId,
    lessonId,
    moduleType,
    title
  ) => {
    const child = effectiveChildrenList.find((c) => c.id === childId);
    if (!child) return;

    if (isOwnedCloudChild(childId) && user) {
      const existing = cloudCompletedByChild[childId] || [];
      const isFirstTime = !existing.includes(lessonId);
      const nextLessons = isFirstTime ? sanitizeLessonIdList([...existing, lessonId]) : existing;
      const nextStars = child.stars + (isFirstTime ? 2 : 1);
      const nextMinutes = child.totalMinutes + 4;
      setCloudCompletedByChild((prev) => ({ ...prev, [childId]: nextLessons }));
      setCloudChildren((prev) =>
        prev.map((c) =>
          c.id === childId ? { ...c, stars: nextStars, totalMinutes: nextMinutes } : c
        )
      );
      void updateCloudChildProgress(childId, {
        completedLessonIds: nextLessons,
        stars: nextStars,
        totalMinutes: nextMinutes,
      }).catch((err) => setCloudError(formatCloudError(err)));

      const now = new Date();
      const timestamp = `${now.toISOString().slice(0, 10)} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const resultLabel = isFirstTime ? 'Selesai (+2)' : 'Diulang (+1)';
      setCloudActivityLogs((prev) => [
        {
          id: `act-tmp-${Date.now()}`,
          childId,
          childName: child.displayName,
          moduleType,
          activityTitle: title,
          resultLabel,
          minutesSpent: 4,
          timestamp,
        },
        ...prev,
      ]);
      void addCloudActivityLog(user.uid, childId, {
        childName: child.displayName,
        moduleType,
        activityTitle: title,
        resultLabel,
        minutesSpent: 4,
      }).catch((err) => setCloudError(formatCloudError(err)));
      return;
    }

    const existing = completedLessonsByChild[childId] || [];
    const isFirstTime = !existing.includes(lessonId);
    if (isFirstTime) {
      setCompletedLessonsByChild((prev) => ({
        ...prev,
        [childId]: [...(prev[childId] || []), lessonId],
      }));
    }
    awardChildStars(childId, isFirstTime ? 2 : 1, {
      childId,
      childName: child.displayName,
      moduleType,
      activityTitle: title,
      resultLabel: isFirstTime ? 'Selesai (+2)' : 'Diulang (+1)',
      minutesSpent: 4,
    });
  };

  const recordGameCompleted: AppContextValue['recordGameCompleted'] = (
    childId,
    gameTitle,
    moduleType,
    minutesSpent
  ) => {
    const child = effectiveChildrenList.find((c) => c.id === childId);
    if (!child) return;

    if (isOwnedCloudChild(childId) && user) {
      const nextCount = (cloudGamesByChild[childId] || 0) + 1;
      const nextStars = child.stars + 2;
      const nextMinutes = child.totalMinutes + minutesSpent;
      setCloudGamesByChild((prev) => ({ ...prev, [childId]: nextCount }));
      setCloudChildren((prev) =>
        prev.map((c) =>
          c.id === childId ? { ...c, stars: nextStars, totalMinutes: nextMinutes } : c
        )
      );
      void updateCloudChildProgress(childId, {
        gamesCompletedCount: nextCount,
        stars: nextStars,
        totalMinutes: nextMinutes,
      }).catch((err) => setCloudError(formatCloudError(err)));

      const now = new Date();
      const timestamp = `${now.toISOString().slice(0, 10)} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      setCloudActivityLogs((prev) => [
        {
          id: `act-tmp-${Date.now()}`,
          childId,
          childName: child.displayName,
          moduleType,
          activityTitle: `Game: ${gameTitle}`,
          resultLabel: 'Selesai (+2)',
          minutesSpent,
          timestamp,
        },
        ...prev,
      ]);
      void addCloudActivityLog(user.uid, childId, {
        childName: child.displayName,
        moduleType,
        activityTitle: `Game: ${gameTitle}`,
        resultLabel: 'Selesai (+2)',
        minutesSpent,
      }).catch((err) => setCloudError(formatCloudError(err)));
      return;
    }

    setGamesCompletedByChild((prev) => ({
      ...prev,
      [childId]: (prev[childId] || 0) + 1,
    }));
    awardChildStars(childId, 2, {
      childId,
      childName: child.displayName,
      moduleType,
      activityTitle: `Game: ${gameTitle}`,
      resultLabel: 'Selesai (+2)',
      minutesSpent,
    });
  };

  const applyInitialAssessment: AppContextValue['applyInitialAssessment'] = (
    childId,
    levels,
    reason,
    skipped = false
  ) => {
    const child = effectiveChildrenList.find((c) => c.id === childId);
    if (!child) return;

    if (isOwnedCloudChild(childId) && user) {
      const nextStars = child.stars + (skipped ? 0 : 3);
      const nextMinutes = child.totalMinutes + (skipped ? 0 : 5);
      setCloudChildren((prev) =>
        prev.map((c) =>
          c.id === childId
            ? { ...c, levels, stars: nextStars, totalMinutes: nextMinutes }
            : c
        )
      );
      setCloudAssessmentByChild((prev) => ({ ...prev, [childId]: true }));
      void updateCloudChildProgress(childId, {
        levels,
        assessmentDone: true,
        stars: nextStars,
        totalMinutes: nextMinutes,
      }).catch((err) => setCloudError(formatCloudError(err)));

      const createdAt = new Date().toISOString().slice(0, 10);
      setCloudQuizHistory((prev) => [
        {
          id: `qr-init-${Date.now()}`,
          childId,
          moduleType: 'membaca',
          levelTested: 1,
          scorePercent: skipped ? 0 : 100,
          correctCount: skipped ? 0 : 1,
          totalQuestions: 1,
          recommendedLevel: levels.membaca,
          reason,
          createdAt,
        },
        ...prev,
      ]);
      void addCloudQuizResult(user.uid, childId, {
        moduleType: 'membaca',
        levelTested: 1,
        scorePercent: skipped ? 0 : 100,
        correctCount: skipped ? 0 : 1,
        totalQuestions: 1,
        recommendedLevel: levels.membaca,
        reason,
      }).catch((err) => setCloudError(formatCloudError(err)));
      return;
    }

    setLocalChildren((prev) =>
      prev.map((c) => (c.id === childId ? { ...c, levels } : c))
    );
    setAssessmentDoneByChild((prev) => ({ ...prev, [childId]: true }));
    if (!skipped) {
      awardChildStars(childId, 3, {
        childId,
        childName: child.displayName,
        moduleType: 'membaca',
        activityTitle: 'Asesmen Awal Adaptif',
        resultLabel: 'Penempatan selesai',
        minutesSpent: 5,
      });
    }
    const createdAt = new Date().toISOString().slice(0, 10);
    setQuizHistory((prev) => [
      {
        id: `qr-init-${Date.now()}`,
        childId,
        moduleType: 'membaca',
        levelTested: 1,
        scorePercent: skipped ? 0 : 100,
        correctCount: skipped ? 0 : 1,
        totalQuestions: 1,
        recommendedLevel: levels.membaca,
        reason,
        createdAt,
      },
      ...prev,
    ]);
  };

  const addQuizResult: AppContextValue['addQuizResult'] = (record) => {
    const createdAt = new Date().toISOString().slice(0, 10);
    if (isOwnedCloudChild(record.childId) && user) {
      setCloudQuizHistory((prev) => [
        { ...record, id: `qr-tmp-${Date.now()}`, createdAt },
        ...prev,
      ]);
      void addCloudQuizResult(user.uid, record.childId, {
        moduleType: record.moduleType,
        levelTested: record.levelTested,
        scorePercent: record.scorePercent,
        correctCount: record.correctCount,
        totalQuestions: record.totalQuestions,
        recommendedLevel: record.recommendedLevel,
        reason: record.reason,
      }).catch((err) => setCloudError(formatCloudError(err)));
      return;
    }

    setQuizHistory((prev) => [
      { ...record, id: `qr-${Date.now()}`, createdAt },
      ...prev,
    ]);
  };

  const updateProductPrice = (productId: string, newPrice: number) => {
    const safePrice = Math.max(0, Math.round(newPrice));
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? { ...p, price: safePrice, accessType: safePrice === 0 ? 'free' : 'premium' }
          : p
      )
    );
  };

  const toggleProductPublished = (productId: string) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, isPublished: !p.isPublished } : p))
    );
  };

  const addToCart = (productId: string) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        return prev.map((item) =>
          item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { productId, quantity: 1 }];
    });
    setCartOpen(true);
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.productId === productId ? { ...item, quantity } : item))
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const clearCart = () => {
    setCart([]);
    setCouponInput('');
  };

  const createDemoOrder = (customerName: string): OrderRecord | null => {
    if (cart.length === 0) return null;
    const titles = cart
      .map((item) => {
        const prod = products.find((p) => p.id === item.productId);
        return prod ? `${prod.title}${item.quantity > 1 ? ` x${item.quantity}` : ''}` : null;
      })
      .filter(Boolean) as string[];

    const newOrder: OrderRecord = {
      id: `ORD-DEMO-${orders.length + 101}`,
      customerName: customerName.trim() || 'Pengguna Demo',
      productTitles: titles,
      totalAmount: cartTotals.total,
      discountAmount: cartTotals.discountAmount,
      status: cartTotals.total === 0 ? 'lunas' : 'demo_tersimpan',
      paymentGateway: cartTotals.total === 0 ? 'Gratis' : 'Midtrans (Belum Aktif)',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setOrders((prev) => [newOrder, ...prev]);
    clearCart();
    return newOrder;
  };

  const checkoutServerOrder: AppContextValue['checkoutServerOrder'] = async (input) => {
    if (cart.length === 0) {
      return { ok: false, error: 'Keranjang belanja masih kosong.' };
    }
    const serverRes = await submitServerOrder({
      items: cart.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      couponCode: couponInput.trim() || undefined,
      gateway: input.gateway,
      customerName: input.customerName,
      customerEmail: user?.email || undefined,
    });
    if (!serverRes.ok) {
      return { ok: false, error: serverRes.error };
    }

    const so = serverRes.data.order;
    const gwLabel: OrderRecord['paymentGateway'] =
      so.gateway === 'gratis' ? 'Gratis' : so.gateway === 'xendit' ? 'Xendit' : 'Midtrans';
    const orderRec: OrderRecord = {
      id: so.id,
      customerName: so.customerName,
      productTitles: so.productTitles,
      subtotal: so.subtotal,
      discountAmount: so.discountAmount,
      totalAmount: so.totalAmount,
      appliedCouponCode: so.appliedCouponCode,
      status: so.status,
      paymentGateway: gwLabel,
      mode: so.mode,
      redirectUrl: so.redirectUrl,
      createdAt: so.createdAt.slice(0, 10),
    };

    const mintedLicenses: LicenseRecord[] = so.licenses.map((lic) => ({
      id: `lic-${so.id}-${lic.productId}`,
      orderId: so.id,
      productId: lic.productId,
      productTitle: lic.productTitle,
      code: lic.code,
      accessType: so.totalAmount === 0 ? 'free' : 'premium',
      status: 'aktif',
      downloadUrl: lic.downloadUrl,
      createdAt: so.createdAt.slice(0, 10),
    }));

    if (user) {
      setCloudOrders((prev) => [orderRec, ...prev]);
      if (mintedLicenses.length > 0) {
        setCloudLicenses((prev) => [...mintedLicenses, ...prev]);
      }
      void saveCloudOrder(user.uid, {
        id: so.id,
        customerName: so.customerName,
        productTitles: so.productTitles,
        subtotal: so.subtotal,
        discountAmount: so.discountAmount,
        totalAmount: so.totalAmount,
        appliedCouponCode: so.appliedCouponCode,
        status: so.status,
        paymentGateway: so.gateway,
        mode: so.mode,
      }).catch((err) => setCloudError(formatCloudError(err)));

      if (so.totalAmount === 0) {
        for (const lic of mintedLicenses) {
          void saveFreeCloudLicense(user.uid, {
            orderId: lic.orderId,
            productId: lic.productId,
            productTitle: lic.productTitle,
            code: lic.code,
          }).catch((err) => setCloudError(formatCloudError(err)));
        }
      }
    } else {
      setOrders((prev) => [orderRec, ...prev]);
      if (mintedLicenses.length > 0) {
        setLicenses((prev) => [...mintedLicenses, ...prev]);
      }
    }

    clearCart();
    return {
      ok: true,
      order: orderRec,
      licenses: mintedLicenses,
      notice: serverRes.data.notice,
    };
  };

  const setAudioSettings = (patch: Partial<AudioSettings>) => {
    setAudioSettingsState((prev) => ({ ...prev, ...patch }));
  };

  const effectiveOrders = cloudSyncEnabled && cloudOrders.length > 0 ? cloudOrders : orders;
  const effectiveLicenses = cloudSyncEnabled && cloudLicenses.length > 0 ? cloudLicenses : licenses;

  return (
    <AppContext.Provider
      value={{
        authReady,
        user,
        userProfile,
        isAdmin,
        cloudSyncEnabled,
        cloudLoading,
        cloudError,
        cloudChildrenCount: cloudChildren.length,
        clearCloudError: () => setCloudError(null),
        signInWithGoogle,
        signOutUser,
        refreshCloudData,
        importDemoChildrenToCloud,
        demoRole,
        setDemoRole,
        childrenList: effectiveChildrenList,
        activeChildId: activeChild.id,
        activeChild,
        setActiveChildId,
        addChildProfile,
        updateChildProfile,
        deleteChildProfile,
        awardChildStars,
        completedLessonsByChild: effectiveCompletedMap,
        markLessonCompleted,
        gamesCompletedByChild: effectiveGamesMap,
        recordGameCompleted,
        assessmentDoneByChild: effectiveAssessmentMap,
        applyInitialAssessment,
        quizHistory: effectiveQuizHistory,
        addQuizResult,
        activityLogs: effectiveActivityLogs,
        products,
        updateProductPrice,
        toggleProductPublished,
        cart,
        isCartOpen,
        setCartOpen,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        couponInput,
        setCouponInput,
        cartTotals,
        orders: effectiveOrders,
        licenses: effectiveLicenses,
        createDemoOrder,
        checkoutServerOrder,
        audioSettings,
        setAudioSettings,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}

export function getModuleMeta(moduleType: ModuleType) {
  switch (moduleType) {
    case 'membaca':
      return {
        label: 'Membaca',
        colorText: 'text-[#1D4ED8]',
        colorBg: 'bg-[#EFF6FF]',
        colorBorder: 'border-[#BFDBFE]',
        accentHex: '#60A5FA',
      };
    case 'menulis':
      return {
        label: 'Menulis',
        colorText: 'text-[#C2410C]',
        colorBg: 'bg-[#FFF7ED]',
        colorBorder: 'border-[#FED7AA]',
        accentHex: '#FB923C',
      };
    case 'berhitung':
      return {
        label: 'Berhitung',
        colorText: 'text-[#15803D]',
        colorBg: 'bg-[#F0FDF4]',
        colorBorder: 'border-[#BBF7D0]',
        accentHex: '#86EFAC',
      };
  }
}
