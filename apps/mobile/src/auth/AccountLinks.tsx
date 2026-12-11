import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { clearAgeGate } from '@/auth/ageGate';
import { useAuth } from '@/auth/AuthProvider';
import { deleteAccount } from '@/auth/methods';
import { Button } from '@/ui/Button';
import { Dialog } from '@/ui/Dialog';
import { Text } from '@/ui/Text';
import { hit, space } from '@/ui/theme';
import { t } from '@/i18n';

/**
 * Quiet "Sign out · Delete account" links for screens that sit before the
 * subscription (and so before Settings). Apple 5.1.1(v) and Play require that
 * an account made in the app can be deleted from the app, from wherever the
 * person ends up. Deletion uses the same confirm step as Settings.
 */
export function AccountLinks() {
  const { signOut, setAgeGate } = useAuth();
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onDelete = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    const res = await deleteAccount();
    setBusy(false);
    if (!res.ok) {
      setError(res.message);
      setConfirm(false);
      return;
    }
    await clearAgeGate();
    setAgeGate(null);
  };

  return (
    <View>
      <View style={styles.row}>
        <QuietLink label={t('common.signOut')} onPress={() => void signOut()} />
        <QuietLink label={t('settings.delete')} onPress={() => setConfirm(true)} />
      </View>
      {error ? (
        <Text variant="small" muted accessibilityLiveRegion="polite" style={styles.center}>
          {error}
        </Text>
      ) : null}
      <Dialog visible={confirm} title={t('settings.deleteTitle')} body={t('settings.deleteBody')} onDismiss={() => setConfirm(false)}>
        <Button label={t('settings.keepAccount')} onPress={() => setConfirm(false)} />
        <Button variant="quiet" label={t('settings.deletePermanently')} disabled={busy} onPress={() => void onDelete()} />
      </Dialog>
    </View>
  );
}

/** Small, muted text with a full 48 pt touch target. */
export function QuietLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" hitSlop={space.sm} style={({ pressed }) => [styles.link, { opacity: pressed ? 0.6 : 1 }]}>
      <Text variant="small" muted>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', columnGap: space.lg },
  link: { minHeight: hit.minTarget, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.xs },
  center: { textAlign: 'center' },
});
