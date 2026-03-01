import { firebaseAuth, firebaseFirestore } from '@/firebase/firebase';
import messaging from '@react-native-firebase/messaging';
import { doc, setDoc } from '@react-native-firebase/firestore';
import { Platform } from 'react-native';

const USERS_COLLECTION = 'users';
const FCM_TOKEN_FIELD = 'fcmToken';

/**
 * Зберігає FCM токен у Firestore users/{uid}.fcmToken.
 * Викликати після логіну та при onTokenRefresh.
 */
export async function saveFcmTokenToFirestore(token: string): Promise<void> {
  const uid = firebaseAuth.currentUser?.uid;
  if (!uid) return;

  await setDoc(
    doc(firebaseFirestore, USERS_COLLECTION, uid),
    { [FCM_TOKEN_FIELD]: token },
    { merge: true }
  );
}

/**
 * Запит дозволу на нотифікації (iOS). На Android не потрібен.
 */
export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS !== 'ios') return true;
  const authStatus = await messaging().requestPermission();
  // 1 = AUTHORIZED, 2 = PROVISIONAL
  return authStatus === 1 || authStatus === 2;
}

/**
 * Отримує поточний FCM токен і зберігає його у Firestore.
 * Потрібно викликати при старті після логіну.
 */
export async function refreshFcmToken(): Promise<string | null> {
  const user = firebaseAuth.currentUser;
  if (!user) return null;

  try {
    const hasPermission = await requestNotificationPermission();
    if (!hasPermission) return null;

    const token = await messaging().getToken();
    if (token) {
      await saveFcmTokenToFirestore(token);
      return token;
    }
  } catch (e) {
    console.warn('FCM getToken error:', e);
  }
  return null;
}

/**
 * Підписується на оновлення FCM токена (рефреш) і зберігає новий токен у Firestore.
 * Повертає функцію для відписки (викликати при unmount).
 */
export function onFcmTokenRefresh(callback?: (token: string) => void): () => void {
  const unsubscribe = messaging().onTokenRefresh(async (token: string) => {
    await saveFcmTokenToFirestore(token);
    callback?.(token);
  });
  return unsubscribe;
}

/**
 * Ініціалізує FCM для поточного користувача: отримує токен, зберігає, слухає рефреш.
 * Викликати після логіну. Повертає функцію для очищення (наприклад при logout).
 */
export function initFcmForUser(): () => void {
  const unsubscribeRefresh = onFcmTokenRefresh();
  void refreshFcmToken(); // поточний токен одразу
  return unsubscribeRefresh;
}
