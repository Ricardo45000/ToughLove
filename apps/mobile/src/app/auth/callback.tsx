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
const LINK_GRACE_MS = 2000;

export default function AuthCallbackScreen() {
  useLanguage();
  const p = usePalette();
  const { session, loading } = useAuth();
  const params = useLocalSearchParams();
  const url = Linking.useLinkingURL();
  // Fallback for cold starts, where the link event can arrive before or after
  // this screen mounts (seen on Android): also read the URL the app opened with.
  const [initialUrl, setInitialUrl] = useState<string | null>(null);
  useEffect(() => {
    void Linking.getInitialURL().then(setInitialUrl, () => undefined);
  }, []);
  const parsed = useMemo(() => parseAuthCallback([url, initialUrl], params), [url, initialUrl, params]);
  // Never swap an existing session for one carried in a link: that would be
  // someone else's account. Sign out first to use a different one.
  const result = useMemo(() => (session && parsed.kind === 'tokens' ? ({ kind: 'none' } as const) : parsed), [session, parsed]);
  const [error, setError] = useState<string | null>(null);
  const shownError = error ?? (result.kind === 'error' ? result.message : null);
  // Give a late link a moment to arrive before calling it incomplete.
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setWaited(true), LINK_GRACE_MS);
    return () => clearTimeout(timer);
  }, []);
  // The link last acted on; a different link that arrives later gets its own try.
  const started = useRef<string | null>(null);

  useEffect(() => {
    // Wait until the saved session has loaded, so a link can't slip in before
    // we know whether someone is already signed in.
    if (loading || (result.kind !== 'code' && result.kind !== 'tokens')) return;
    const key = result.kind === 'code' ? result.code : result.refreshToken;
    if (started.current === key) return;
    started.current = key;
    setError(null);
    const done = result.kind === 'code' ? completeEmailLink(result.code) : completeEmailLinkTokens(result.accessToken, result.refreshToken);
    void done.then((res) => {
      if (res.ok) router.replace('/');
      else setError(res.message);
    });
  }, [result, loading]);

  if (!loading && session && result.kind !== 'code') return <Redirect href="/" />;

  if (shownError || (result.kind === 'none' && waited && !loading)) {
    return (
      <Screen footer={<Button label={t('callback.back')} onPress={() => router.replace('/sign-in')} />}>
        <Text variant="title" accessibilityRole="header">
          {t('callback.title')}
        </Text>
        <Text muted>{shownError ?? t('callback.incomplete')}</Text>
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
