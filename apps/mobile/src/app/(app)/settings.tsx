import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { clearAgeGate } from '@/auth/ageGate';
import { useAuth } from '@/auth/AuthProvider';
import { deleteAccount } from '@/auth/methods';
import { useConfig } from '@/config/ConfigProvider';
import { Button } from '@/ui/Button';
import { Dialog } from '@/ui/Dialog';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';
import { space } from '@/ui/theme';

export default function SettingsScreen() {
  const { signOut, setAgeGate } = useAuth();
  const { config, refresh, source, variant } = useConfig();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onDelete = async () => {
    setError(null);
    const res = await deleteAccount();
    if (!res.ok) {
      setError(res.message);
      setConfirmDelete(false);
      return;
    }
    await clearAgeGate();
    setAgeGate(null);
  };

  return (
    <Screen>
      <View style={styles.section}>
        <Text variant="heading">About</Text>
        <Button variant="secondary" label="Privacy policy" onPress={() => void Linking.openURL(config.legal.privacyUrl)} />
        <Button variant="secondary" label="Terms" onPress={() => void Linking.openURL(config.legal.termsUrl)} />
        <Button variant="secondary" label="Support" onPress={() => void Linking.openURL(config.legal.supportUrl)} />
      </View>

      <View style={styles.section}>
        <Text variant="heading">Account</Text>
        <Button variant="secondary" label="Sign out" onPress={signOut} />
        <Button variant="quiet" label="Delete account" onPress={() => setConfirmDelete(true)} />
        {error ? <Text muted>{error}</Text> : null}
      </View>

      {__DEV__ ? (
        <View style={styles.section}>
          <Text variant="heading">Developer</Text>
          <Text muted>
            Config: {source} · {variant}
          </Text>
          <Button variant="secondary" label="Refresh remote config" confirmLabel="Refreshed" onPress={async () => (await refresh(), true)} />
        </View>
      ) : null}

      <Dialog
        visible={confirmDelete}
        title="Delete your account?"
        body="This permanently deletes your account, limits, goals and history. If you have a subscription, cancel it in your App Store or Google Play settings first — deleting the account doesn’t stop store billing."
        onDismiss={() => setConfirmDelete(false)}
      >
        <Button label="Keep my account" onPress={() => setConfirmDelete(false)} />
        <Button variant="quiet" label="Delete permanently" onPress={onDelete} />
      </Dialog>
    </Screen>
  );
}

const styles = StyleSheet.create({ section: { gap: space.sm, marginBottom: space.md } });
