import { DefaultTheme, ThemeProvider as NavigationThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack, useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useRef } from 'react';
import 'react-native-reanimated';

import toastConfig from '@/components/toast-сonfig';
import { restoreAuthSession } from '@/services/authService';
import { useProfileStore } from '@/store/useProfileStore';
import { StatusBar } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  initialRouteName: 'index',
};

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  if (!loaded) {
    return null;
  }

  return <RootLayoutNav />;
}

const RootLayoutNav = () => {
  const router = useRouter();
  const setUser = useProfileStore((s) => s.setUser);
  const didRestore = useRef(false);

  useEffect(() => {
    if (didRestore.current) return;
    didRestore.current = true;

    (async () => {
      const profile = await restoreAuthSession();
      setUser(profile ?? null);
      if (profile) {
        router.replace('/(tabs)/weather');
      } else {
        router.replace('/');
      }
      await SplashScreen.hideAsync();
    })();
  }, [router, setUser]);

  return (
    <NavigationThemeProvider value={DefaultTheme}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <>
            <StatusBar barStyle="light-content" backgroundColor="#4c669f" />
            <Stack>
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="index" options={{ headerShown: false }} />
              <Stack.Screen
                name="auth"
                options={{
                  headerShown: true,
                  headerBackTitle: 'Back',
                }}
              />
            </Stack>
            <Toast config={toastConfig} />
          </>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </NavigationThemeProvider>
  );
};
