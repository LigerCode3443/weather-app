import { firebaseAuth, firebaseFirestore } from '@/firebase/firebase';
import { secureDelete, secureGet, secureSet } from '@/lib/secureStorage';
import type { ProfileUser } from '@/store/useProfileStore';
import auth from '@react-native-firebase/auth';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from '@react-native-firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from '@react-native-firebase/firestore';

const AUTH_ID_TOKEN_KEY = 'auth.idToken';

const getJwtExp = (token: string): number | null => {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    return typeof payload.exp === 'number' ? payload.exp : null;
  } catch {
    return null;
  }
};

const isTokenExpired = (token: string): boolean => {
  const exp = getJwtExp(token);
  if (exp == null) return true;
  return Date.now() / 1000 >= exp - 60;
};

export const updateUserProfile = async (
  uid: string,
  patch: {
    displayName?: string;
    location?: string | null;
    locationSecond?: string | null;
    locationThird?: string | null;
  },
): Promise<void> => {
  await setDoc(doc(firebaseFirestore, 'users', uid), patch, { merge: true });
};

function toProfileUser(
  uid: string,
  email: string | null,
  data?: {
    displayName?: string;
    location?: string | null;
    locationSecond?: string | null;
    locationThird?: string | null;
    role?: string;
  } | null,
): ProfileUser {
  return {
    uid,
    displayName: data?.displayName ?? email?.split('@')[0] ?? '',
    email,
    location: data?.location ?? null,
    locationSecond: data?.locationSecond ?? null,
    locationThird: data?.locationThird ?? null,
    role: data?.role ?? 'user',
  };
}

export const loginUser = async (email: string, password: string): Promise<ProfileUser> => {
  try {
    const userCredential = await signInWithEmailAndPassword(firebaseAuth, email, password);
    const user = userCredential.user;
    const userDoc = await getDoc(doc(firebaseFirestore, 'users', user.uid));
    const data = userDoc.exists() ? userDoc.data() : null;
    return toProfileUser(user.uid, user.email ?? null, data);
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
};

export const registerUser = async (email: string, password: string): Promise<ProfileUser> => {
  try {
    const userCredential = await createUserWithEmailAndPassword(firebaseAuth, email, password);
    const user = userCredential.user;

    const profile: ProfileUser = toProfileUser(user.uid, user.email ?? null, {
      displayName: email.split('@')[0],
      location: null,
      locationSecond: null,
      locationThird: null,
      role: 'user',
    });

    await setDoc(doc(firebaseFirestore, 'users', user.uid), {
      ...profile,
      createdAt: serverTimestamp(),
    });

    return profile;
  } catch (error) {
    console.error('Registration error:', error);
    throw error;
  }
};

/**
 * Вхід або реєстрація через Google (Firebase + Firestore).
 * Якщо користувач новий — створює документ у Firestore; якщо існує — повертає профіль.
 */
export const signInWithGoogle = async (idToken: string): Promise<ProfileUser> => {
  const googleCredential = auth.GoogleAuthProvider.credential(idToken);
  const userCredential = await firebaseAuth.signInWithCredential(googleCredential);
  const user = userCredential.user;

  const userDoc = await getDoc(doc(firebaseFirestore, 'users', user.uid));
  const data = userDoc.exists() ? userDoc.data() : null;

  if (!userDoc.exists()) {
    const displayName =
      user.displayName ?? user.email?.split('@')[0] ?? 'User';
    const profile: ProfileUser = toProfileUser(user.uid, user.email ?? null, {
      displayName,
      location: null,
      locationSecond: null,
      locationThird: null,
      role: 'user',
    });
    await setDoc(doc(firebaseFirestore, 'users', user.uid), {
      ...profile,
      createdAt: serverTimestamp(),
    });
    return profile;
  }

  return toProfileUser(user.uid, user.email ?? null, data);
};

export const logoutUser = async () => {
  try {
    await signOut(firebaseAuth);
    await clearAuthToken();
  } catch (error) {
    console.error('Logout error:', error);
    throw error;
  }
};

const getFreshTokenFromFirebase = async (): Promise<string | null> => {
  try {
    const user = firebaseAuth.currentUser;
    if (!user) return null;
    return await user.getIdToken(true);
  } catch (error) {
    console.error('Failed to refresh token:', error);
    return null;
  }
};

export const saveAuthToken = async (token: string): Promise<void> => {
  await secureSet(AUTH_ID_TOKEN_KEY, token);
};

export const clearAuthToken = async (): Promise<void> => {
  await secureDelete(AUTH_ID_TOKEN_KEY);
};

export const getValidToken = async (): Promise<string | null> => {
  const stored = await secureGet(AUTH_ID_TOKEN_KEY);
  if (stored && !isTokenExpired(stored)) {
    return stored;
  }

  const fresh = await getFreshTokenFromFirebase();
  if (fresh) {
    await saveAuthToken(fresh);
    return fresh;
  }

  return null;
};

export const restoreAuthSession = async (): Promise<ProfileUser | null> => {
  const cur = firebaseAuth.currentUser;
  if (!cur) return null;

  try {
    const userDoc = await getDoc(doc(firebaseFirestore, 'users', cur.uid));
    const data = userDoc.exists() ? userDoc.data() : null;
    const profile = toProfileUser(cur.uid, cur.email ?? null, data);
    await getValidToken();
    return profile;
  } catch (error) {
    console.error('restoreAuthSession error:', error);
    return null;
  }
};
