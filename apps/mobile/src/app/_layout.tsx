import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '@/auth/AuthProvider';
import { ConfigProvider } from '@/config/ConfigProvider';
import { envError } from '@/lib/env';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';
import { usePalette } from '@/ui/theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      {envError ? (
        <SetupRequired message={envError} />
      ) : (
        <ConfigProvider>
          <AuthProvider>
            <RootStack />
          </AuthProvider>
        </ConfigProvider>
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
