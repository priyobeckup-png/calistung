import { signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from './config';
import { handleFirestoreError, OperationType } from './errors';
import { BLUEPRINT_LIMITS, clampText, sanitizeHttpsUrl } from '../../utils/validation';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'priyobeckup@gmail.com';

export interface CloudUserProfile {
  uid: string;
  displayName: string;
  role: 'parent' | 'teacher';
  photoURL?: string;
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutFromFirebase(): Promise<void> {
  await signOut(auth);
}

export async function ensureUserDocuments(
  user: User,
  consentAccepted = true
): Promise<CloudUserProfile> {
  const uid = user.uid;
  const userPath = `users/${uid}`;
  const privatePath = `users/${uid}/private/info`;

  const displayName = clampText(
    user.displayName || user.email?.split('@')[0] || 'Orang Tua CALISTUNG',
    BLUEPRINT_LIMITS.userDisplayNameMaxLength,
    'Orang Tua CALISTUNG'
  );
  const photoURL = sanitizeHttpsUrl(user.photoURL);
  const email = clampText(user.email || '', BLUEPRINT_LIMITS.emailMaxLength);

  let existingProfile: CloudUserProfile | null = null;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (snap.exists()) {
      const data = snap.data();
      existingProfile = {
        uid,
        displayName: String(data.displayName || displayName),
        role: data.role === 'teacher' ? 'teacher' : 'parent',
        photoURL: typeof data.photoURL === 'string' ? data.photoURL : undefined,
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  if (!existingProfile) {
    const payload = {
      uid,
      displayName,
      role: 'parent' as const,
      ...(photoURL ? { photoURL } : {}),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'users', uid), payload);
      existingProfile = {
        uid,
        displayName,
        role: 'parent',
        ...(photoURL ? { photoURL } : {}),
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, userPath);
    }
  } else if (existingProfile.displayName !== displayName || (photoURL && existingProfile.photoURL !== photoURL)) {
    try {
      await updateDoc(doc(db, 'users', uid), {
        displayName,
        ...(photoURL ? { photoURL } : {}),
        updatedAt: serverTimestamp(),
      });
      existingProfile = {
        ...existingProfile,
        displayName,
        ...(photoURL ? { photoURL } : {}),
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, userPath);
    }
  }

  // Ensure isolated PII doc exists
  if (email) {
    let hasPrivateInfo = false;
    try {
      const privSnap = await getDoc(doc(db, 'users', uid, 'private', 'info'));
      hasPrivateInfo = privSnap.exists();
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, privatePath);
    }

    if (!hasPrivateInfo) {
      try {
        await setDoc(doc(db, 'users', uid, 'private', 'info'), {
          uid,
          email,
          consentAccepted: Boolean(consentAccepted),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, privatePath);
      }
    }
  }

  return existingProfile;
}

export async function checkIsAdminUser(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email === BOOTSTRAPPED_ADMIN_EMAIL) return true;
  const adminPath = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, adminPath);
  }
}
