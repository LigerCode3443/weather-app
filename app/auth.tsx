import AuthForm, { type AuthFormType } from '@/components/auth-form';
import { getValidToken, loginUser, registerUser } from '@/services/authService';
import { useProfileStore } from '@/store/useProfileStore';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { useLayoutEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Toast from 'react-native-toast-message';

export default function AuthScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const { type = 'login' } = useLocalSearchParams<{ type?: AuthFormType }>();
  const setUser = useProfileStore((s) => s.setUser);

  const formType: AuthFormType = type === 'register' ? 'register' : 'login';

  useLayoutEffect(() => {
    navigation.setOptions({
      title: formType === 'login' ? 'Login' : 'Register',
      headerStyle: { backgroundColor: '#4c669f' },
      headerTintColor: '#fff',
    });
  }, [navigation, formType]);

  const handleSuccess = () => {
    router.back();
  };

  const handleSubmitLogin = async (data: { email: string; password: string }) => {
    try {
      const user = await loginUser(data.email, data.password);
      setUser(user);
      await getValidToken();
      handleSuccess();
    } catch (e: unknown) {
      Toast.show({ type: 'error', text1: 'Login failed', text2: (e as Error).message });
    }
  };

  const handleSubmitRegister = async (data: { email: string; password: string }) => {
    try {
      const user = await registerUser(data.email, data.password);
      setUser(user);
      await getValidToken();
      handleSuccess();
    } catch (e: unknown) {
      Toast.show({ type: 'error', text1: 'Register failed', text2: (e as Error).message });
    }
  };

  const switchType = () => {
    router.setParams({ type: formType === 'login' ? 'register' : 'login' });
  };

  return (
    <View style={styles.screen}>
      <AuthForm
        type={formType}
        onSubmitLogin={handleSubmitLogin}
        onSubmitRegister={handleSubmitRegister}
      />
      <View style={styles.switchRow}>
        <Text style={styles.switchText}>
          {formType === 'login' ? "Don't have an account? " : 'Already have an account? '}
        </Text>
        <TouchableOpacity onPress={switchType}>
          <Text style={styles.switchLink}>{formType === 'login' ? 'Register' : 'Login'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#4c669f',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 24,
    paddingHorizontal: 16,
  },
  switchText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
  },
  switchLink: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});
