import * as Linking from 'expo-linking';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '@/auth/AuthProvider';
import { parseAuthCallback } from '@/auth/callback';
import { completeEmailLink } from '@/auth/methods';
import { Button } from '@/ui/Button';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';
import { space, usePalette } from '@/ui/theme';

/**
 * Landing route for the email sign-in link (toughlove://auth/callback?code=…).
 * Lives outside the route guards so it works whether or not a session exists.
 */
export default function AuthCallbackScreen() {
  const p = usePalette();
  const { session } = useAuth();
  const params = useLocalSearchParams();
  const url = Linking.useLinkingURL();
  const result = parseAuthCallback(url, params);
  const [error, setError] = useState<string | null>(result.kind === 'error' ? result.message : null);
  const started = useRef(false);

  useEffect(() => {
    if (result.kind !== 'code' || started.current) return;
    started.current = true;
    completeEmailLink(result.code).then((res) => {
      if (res.ok) router.replace('/');
      else setError(res.message);
    });
  }, [result]);

  if (session && result.kind !== 'code') return <Redirect href="/" />;

  if (error || result.kind === 'none') {
    return (
      <Screen footer={<Button label="Back to sign-in" onPress={() => router.replace('/sign-in')} />}>
        <Text variant="title" accessibilityRole="header">
          Couldn’t sign you in
        </Text>
        <Text muted>{error ?? 'This link is incomplete. Ask for a new one from the app.'}</Text>
      </Screen>
    );
  }

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.md, backgroundColor: p.bg }} accessibilityLiveRegion="polite">
      <ActivityIndicator color={p.accent} />
      <Text muted>Signing you in…</Text>
    </View>
  );
}
