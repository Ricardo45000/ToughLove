import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { sendEmailCode, verifyEmailCode } from '@/auth/methods';
import { Button } from '@/ui/Button';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';
import { TextField } from '@/ui/TextField';

export default function VerifyScreen() {
  const { email } = useLocalSearchParams<{ email: string }>();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (!email) return <Redirect href="/sign-in" />;

  const verify = async () => {
    setError(null);
    const res = await verifyEmailCode(email, code);
    if (!res.ok) {
      setError(res.message);
      return false;
    }
    return true; // auth listener swaps the route guard
  };

  const resend = async () => {
    setError(null);
    const res = await sendEmailCode(email);
    setNotice(res.ok ? 'New code sent.' : res.message);
  };

  return (
    <Screen
      footer={
        <>
          <Button label="Continue" onPress={verify} disabled={code.replace(/\D/g, '').length !== 6} />
          <Button variant="quiet" label="Send a new email" onPress={resend} />
        </>
      }
    >
      <Text variant="title" accessibilityRole="header">
        Check your email
      </Text>
      <Text muted>We sent an email to {email}. Tap the sign-in link in it on this phone, or enter the 6-digit code if the email shows one.</Text>
      <TextField
        label="Code"
        value={code}
        onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, 6))}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        autoFocus
        maxLength={6}
        error={error}
      />
      {notice ? (
        <Text variant="small" muted accessibilityLiveRegion="polite">
          {notice}
        </Text>
      ) : null}
    </Screen>
  );
}
