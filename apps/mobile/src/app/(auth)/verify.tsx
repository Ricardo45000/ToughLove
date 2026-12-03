import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { sendEmailCode } from '@/auth/methods';
import { Button } from '@/ui/Button';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';

/**
 * Supabase's default email (free plan) contains a sign-in link, not a code,
 * so this screen only waits. Tapping the link reopens the app at
 * /auth/callback, which signs the user in. (`verifyEmailCode` stays available
 * for when custom SMTP lets us send a 6-digit code.)
 */
export default function VerifyScreen() {
  const { email } = useLocalSearchParams<{ email: string }>();
  const [notice, setNotice] = useState<string | null>(null);

  if (!email) return <Redirect href="/sign-in" />;

  const resend = async () => {
    const res = await sendEmailCode(email);
    setNotice(res.ok ? 'New link sent. Use the newest email.' : res.message);
    return res.ok;
  };

  return (
    <Screen
      footer={
        <>
          <Button label="Send a new link" onPress={resend} />
          <Button variant="quiet" label="Use a different email" onPress={() => router.back()} />
        </>
      }
    >
      <Text variant="title" accessibilityRole="header">
        Check your email
      </Text>
      <Text muted>
        We sent a sign-in link to {email}. Open it on this phone and tap the link. It brings you back here, signed in.
      </Text>
      {notice ? (
        <Text variant="small" muted accessibilityLiveRegion="polite">
          {notice}
        </Text>
      ) : null}
    </Screen>
  );
}
