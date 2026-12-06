import { Fraunces_600SemiBold } from '@expo-google-fonts/fraunces/600SemiBold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '@/auth/AuthProvider';
import { ConfigProvider } from '@/config/ConfigProvider';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { envError } from '@/lib/env';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';
import { usePalette } from '@/ui/theme';

// Keep the launch screen up until the heading font is ready (it's bundled, so this is quick).
void SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ Fraunces_600SemiBold });
  const ready = fontsLoaded || !!fontError; // on error, fall back to the system font
  useEffect(() => {
    if (ready) void SplashScreen.hideAsync().catch(() => undefined);
  }, [ready]);
  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      {envError ? (
        <SetupRequired message={envError} />
      ) : (
        <LanguageProvider>
          <ConfigProvider>
            <AuthProvider>
              <RootStack />
            </AuthProvider>
          </ConfigProvider>
        </LanguageProvider>
      )}
    </SafeAreaProvider>
  );
}

/**
 * Route guards (Expo Router `Stack.Protected`):
 *   no age declaration        → age gate
 *   age gate passed, signed out → sign-in
 *   signed in                  → app
 */
function RootStack() {
  const { loading, session, ageGate, demo } = useAuth();
  const p = usePalette();
  if (loading) return <View style={{ flex: 1, backgroundColor: p.bg }} />;

  const signedIn = !!session || demo;
  const agePassed = ageGate?.passed === true;
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: p.bg }, animation: 'fade' }}>
      <Stack.Protected guard={!signedIn && !agePassed}>
        <Stack.Screen name="age" />
        <Stack.Screen name="not-eligible" options={{ gestureEnabled: false }} />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn && agePassed}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      {/* Email sign-in link target: reachable signed in or out. */}
      <Stack.Screen name="auth/callback" options={{ gestureEnabled: false }} />
    </Stack>
  );
}

function SetupRequired({ message }: { message: string }) {
  return (
    <Screen>
      <Text variant="title">Setup needed</Text>
      <Text muted>{message}</Text>
    </Screen>
  );
}
