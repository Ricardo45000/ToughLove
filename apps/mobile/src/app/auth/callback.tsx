import * as Linking from 'expo-linking';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '@/auth/AuthProvider';
import { parseAuthCallback } from '@/auth/callback';
import { completeEmailLink, completeEmailLinkTokens } from '@/auth/methods';
import { Button } from '@/ui/Button';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';
import { space, usePalette } from '@/ui/theme';
import { t } from '@/i18n';
import { useLanguage } from '@/i18n/LanguageProvider';

/**
 * Landing route for the email sign-in link (toughlove://auth/callback?code=…).
 * Lives outside the route guards so it works whether or not a session exists.
 */
export default function AuthCallbackScreen() {
  useLanguage();
  const p = usePalette();
  const { session } = useAuth();
  const params = useLocalSearchParams();
  const url = Linking.useLinkingURL();
  const parsed = parseAuthCallback(url, params);
  // Never swap an existing session for one carried in a link: that would be
  // someone else's account. Sign out first to use a different one.
  const result = useMemo(() => (session && parsed.kind === 'tokens' ? ({ kind: 'none' } as const) : parsed), [session, parsed]);
  const [error, setError] = useState<string | null>(result.kind === 'error' ? result.message : null);
  const started = useRef(false);

  useEffect(() => {
    if ((result.kind !== 'code' && result.kind !== 'tokens') || started.current) return;
    started.current = true;
    const done = result.kind === 'code' ? completeEmailLink(result.code) : completeEmailLinkTokens(result.accessToken, result.refreshToken);
    void done.then((res) => {
      if (res.ok) router.replace('/');
      else setError(res.message);
    });
  }, [result]);

  if (session && result.kind !== 'code') return <Redirect href="/" />;

  if (error || result.kind === 'none') {
    return (
      <Screen footer={<Button label={t('callback.back')} onPress={() => router.replace('/sign-in')} />}>
        <Text variant="title" accessibilityRole="header">
          {t('callback.title')}
        </Text>
        <Text muted>{error ?? t('callback.incomplete')}</Text>
      </Screen>
    );
  }

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.md, backgroundColor: p.bg }} accessibilityLiveRegion="polite">
      <ActivityIndicator color={p.accent} />
      <Text muted>{t('callback.signingIn')}</Text>
    </View>
  );
}
