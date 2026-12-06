import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { sendEmailCode } from '@/auth/methods';
import { Button } from '@/ui/Button';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';
import { t } from '@/i18n';
import { useLanguage } from '@/i18n/LanguageProvider';

/**
 * Supabase's default email (free plan) contains a sign-in link, not a code,
 * so this screen only waits. Tapping the link reopens the app at
 * /auth/callback, which signs the user in. (`verifyEmailCode` stays available
 * for when custom SMTP lets us send a 6-digit code.)
 */
export default function VerifyScreen() {
  useLanguage();
  const { email } = useLocalSearchParams<{ email: string }>();
  const [notice, setNotice] = useState<string | null>(null);

  if (!email) return <Redirect href="/sign-in" />;

  const resend = async () => {
    const res = await sendEmailCode(email);
    setNotice(res.ok ? t('verify.sent') : res.message);
    return res.ok;
  };

  return (
    <Screen
      footer={
        <>
          <Button label={t('verify.resend')} onPress={resend} />
          <Button variant="quiet" label={t('verify.different')} onPress={() => router.back()} />
        </>
      }
    >
      <Text variant="title" accessibilityRole="header">
        {t('verify.title')}
      </Text>
      <Text muted>
        {t('verify.body', { email })}
      </Text>
      {notice ? (
        <Text variant="small" muted accessibilityLiveRegion="polite">
          {notice}
        </Text>
      ) : null}
    </Screen>
  );
}
