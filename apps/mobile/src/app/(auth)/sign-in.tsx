import * as AppleAuthentication from 'expo-apple-authentication';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, StyleSheet, useColorScheme, View } from 'react-native';
import { useAuth } from '@/auth/AuthProvider';
import { isAppleSignInAvailable, isValidEmail, sendEmailCode, signInWithApple, signInWithGoogle, signInWithPassword } from '@/auth/methods';
import { useConfig } from '@/config/ConfigProvider';
import { env } from '@/lib/env';
import { Button } from '@/ui/Button';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';
import { TextField } from '@/ui/TextField';
import { hit, radius, space } from '@/ui/theme';
import { t } from '@/i18n';
import { useLanguage } from '@/i18n/LanguageProvider';

/** Three ways in, no more (Hick's law): Apple (iOS), Google, email code. */
export default function SignInScreen() {
  useLanguage();
  const { config } = useConfig();
  const { startDemo } = useAuth();
  const scheme = useColorScheme();
  const [appleAvailable, setAppleAvailable] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  // Store review accounts get a password field: reviewers can't open our emails.
  const review = config.auth.reviewEmails.includes(email.trim().toLowerCase());

  useEffect(() => {
    isAppleSignInAvailable().then(setAppleAvailable).catch(() => setAppleAvailable(false));
  }, []);

  const onEmail = async () => {
    setError(null);
    if (review) {
      const res = await signInWithPassword(email, password);
      if (!res.ok) setError(res.message);
      return;
    }
    const res = await sendEmailCode(email);
    if (!res.ok) return setError(res.message);
    router.push({ pathname: '/verify', params: { email: email.trim().toLowerCase() } });
  };

  const onProvider = async (fn: typeof signInWithApple) => {
    setError(null);
    const res = await fn();
    if (!res.ok && !res.cancelled) setError(res.message);
    // On success the auth listener flips the route guard; nothing to navigate.
  };

  return (
    <Screen>
      <Text variant="title" accessibilityRole="header">
        {t('signIn.title')}
      </Text>
      <Text muted>{t('signIn.body')}</Text>

      <View style={styles.group}>
        {appleAvailable ? (
          <AppleAuthentication.AppleAuthenticationButton
            buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
            buttonStyle={
              scheme === 'dark' ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE : AppleAuthentication.AppleAuthenticationButtonStyle.BLACK
            }
            cornerRadius={radius.md}
            style={styles.apple}
            onPress={() => void onProvider(signInWithApple)}
          />
        ) : null}
        {env.googleWebClientId ? <Button variant="secondary" label={t('signIn.google')} onPress={() => onProvider(signInWithGoogle)} /> : null}
      </View>

      <View style={styles.group}>
        <TextField
          label={t('signIn.email')}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          textContentType="emailAddress"
          returnKeyType={review ? 'next' : 'send'}
          onSubmitEditing={review ? undefined : () => void onEmail()}
          error={review ? null : error}
        />
        {review ? (
          <TextField
            label={t('signIn.password')}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={() => void onEmail()}
            error={error}
          />
        ) : null}
        <Button
          label={review ? t('signIn.signIn') : t('signIn.sendLink')}
          onPress={onEmail}
          disabled={!isValidEmail(email) || (review && !password)}
        />
      </View>

      {__DEV__ ? (
        <Button variant="quiet" label={t('signIn.demo')} onPress={startDemo} accessibilityHint={t('signIn.demoHint')} />
      ) : null}

      <Text variant="small" muted style={styles.legal}>
        {t('signIn.legal1')}{' '}
        <Text variant="small" style={styles.link} onPress={() => void Linking.openURL(config.legal.termsUrl)}>
          {t('signIn.terms')}
        </Text>{' '}
        {t('signIn.and')}{' '}
        <Text variant="small" style={styles.link} onPress={() => void Linking.openURL(config.legal.privacyUrl)}>
          {t('signIn.privacy')}
        </Text>
        {t('signIn.legal2')}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  group: { gap: space.sm, marginTop: space.md },
  apple: { height: hit.primaryHeight, width: '100%' },
  legal: { marginTop: 'auto', paddingTop: space.lg },
  link: { textDecorationLine: 'underline' },
});
