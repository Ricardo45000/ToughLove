import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useAuth } from '@/auth/AuthProvider';
import { useConfig } from '@/config/ConfigProvider';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';
import { radius, space, usePalette } from '@/ui/theme';

/**
 * Milestone 1 home: proves auth + profile + config round-trip. Limits, cards
 * and onboarding replace this in M4–M6.
 */
export default function HomeScreen() {
  const p = usePalette();
  const { user, profile } = useAuth();
  const { config, source, variant } = useConfig();
  const enabledApps = config.apps.filter((a) => a.enabled).map((a) => a.displayName);

  return (
    <Screen>
      <View style={styles.header}>
        <Text variant="title" accessibilityRole="header">
          Today
        </Text>
        <Link href="/settings" accessibilityRole="button" accessibilityLabel="Settings" style={styles.settings}>
          <Text muted>Settings</Text>
        </Link>
      </View>

      <View style={[styles.card, { backgroundColor: p.surface, borderColor: p.line }]}>
        <Text variant="heading">You’re signed in</Text>
        <Text muted>{user?.email ?? 'Signed in'}</Text>
        <Text muted>Onboarding: {user?.onboarding_status ?? '—'}</Text>
        <Text muted>Age verified: {profile?.age_verified ? 'yes' : 'pending'}</Text>
      </View>

      <View style={[styles.card, { backgroundColor: p.surface, borderColor: p.line }]}>
        <Text variant="heading">Configuration</Text>
        <Text muted>
          Source: {source} · variant: {variant}
        </Text>
        <Text muted>Tracked apps: {enabledApps.join(', ')}</Text>
        <Text muted>
          Default limit: {config.limits.defaultDailyLimitMinutes} min · step {config.limits.stepMinutes} min
        </Text>
        <Text muted>
          Reset policy: {config.limits.resetPolicy.maxResets} per {config.limits.resetPolicy.period}
        </Text>
        <Text muted>Plans: {config.pricing.plans.map((pl) => pl.label).join(' · ')}</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  settings: { padding: space.sm, minHeight: 48, textAlignVertical: 'center' },
  card: { borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, padding: space.md, gap: space.xs },
});
