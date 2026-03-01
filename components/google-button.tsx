import { getValidToken, signInWithGoogle } from '@/services/authService';
import type { ProfileUser } from '@/store/useProfileStore';
import { useProfileStore } from '@/store/useProfileStore';
import {
  GoogleSignin,
  isSuccessResponse,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity } from 'react-native';
import Toast from 'react-native-toast-message';

import { Google } from '@/public/svg/google';

const WEB_CLIENT_ID = '282932538780-3dumnv51tkgf1mloh3g2f5kgcdllodr9.apps.googleusercontent.com';

type Props = {
  /** Після успішного входу/реєстрації (профіль вже збережено в store) */
  onSuccess?: (user: ProfileUser) => void;
  onError?: (message: string) => void;
};

function isErrorWithCode(err: unknown): err is { code: string } {
  return typeof err === 'object' && err !== null && 'code' in err;
}

export default function GoogleButton({ onSuccess, onError }: Props) {
  const router = useRouter();
  const setUser = useProfileStore((s) => s.setUser);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    GoogleSignin.configure({ webClientId: WEB_CLIENT_ID });
  }, []);

  const handlePress = async () => {
    setLoading(true);
    try {
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const response = await GoogleSignin.signIn();

      if (!isSuccessResponse(response)) {
        const error = response as { code?: string };
        if (error.code === statusCodes.SIGN_IN_CANCELLED) {
          return;
        }
        if (error.code === statusCodes.IN_PROGRESS) {
          return;
        }
        onError?.('Google sign-in was not successful.');
        return;
      }

      const idToken = (response as { data?: { idToken?: string } }).data?.idToken ?? null;
      if (!idToken) {
        onError?.('No ID token. Check webClientId in Google Cloud Console.');
        return;
      }

      const user = await signInWithGoogle(idToken);
      setUser(user);
      await getValidToken();
      onSuccess?.(user);
      router.replace('/(tabs)');
    } catch (err) {
      if (isErrorWithCode(err)) {
        switch (err.code) {
          case statusCodes.SIGN_IN_CANCELLED:
            break;
          case statusCodes.IN_PROGRESS:
            break;
          case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
            onError?.('Play Services not available or outdated.');
            Toast.show({
              type: 'error',
              text1: 'Google Sign-In',
              text2: 'Play Services not available.',
            });
            break;
          default:
            onError?.(err.code ?? 'Unknown error');
            Toast.show({ type: 'error', text1: 'Google Sign-In failed', text2: String(err.code) });
        }
      } else {
        const message = err instanceof Error ? err.message : 'Google Sign-In failed';
        onError?.(message);
        Toast.show({ type: 'error', text1: 'Google Sign-In', text2: message });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <TouchableOpacity onPress={handlePress} style={styles.button} disabled={loading}>
      {loading ? (
        <ActivityIndicator color="white" size="small" />
      ) : (
        <Google height="24px" width="24px" color="white" />
      )}
      <Text style={styles.buttonText}>Continue with Google</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: 'transparent',
    width: '100%',
    paddingVertical: 20,
    paddingHorizontal: 62,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: 'white',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
