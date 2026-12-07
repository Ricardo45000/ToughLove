import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useConfig } from '@/config/ConfigProvider';
import type { AppId } from '@/config/schema';
import { useExperience } from '@/experience/ExperienceProvider';
import { serverAppId } from '@/experience/apps';
import { formatMinutes } from '@/experience/format';
import { track } from '@/lib/analytics';
import { BREATH_MS, Breathe } from '@/ui/Breathe';
import { Button } from '@/ui/Button';
import { Icon } from '@/ui/Icon';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';
import { space, type, usePalette } from '@/ui/theme';
import { t } from '@/i18n';
import { useLanguage } from '@/i18n/LanguageProvider';

/**
 * Mindful open: a few seconds of breathing before a limited app opens.
 * Simulator stand-in for the real interception (iOS shield / Android
 * overlay, M2/M3). Nothing typed or chosen here leaves the phone; only
 * whether the app was opened is counted (with analytics consent).
 */
export default function Pause() {
  useLanguage();
  const p = usePalette();
  const reduce = useReducedMotion();
  const { app, minutes } = useLocalSearchParams<{ app: AppId; minutes: string }>();
  const { config } = useConfig();
  const { addUsage, targets, statusOf } = useExperience();
  const seconds = config.limits.mindfulPauseSeconds;
  const [left, setLeft] = useState(seconds);
  const [phase, setPhase] = useState<'in' | 'out'>('in');

  useEffect(() => {
    if (left <= 0) return;
    const id = setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => clearTimeout(id);
  }, [left]);
  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setPhase((x) => (x === 'in' ? 'out' : 'in')), BREATH_MS);
    return () => clearInterval(id);
  }, [reduce]);

  const name = config.apps.find((a) => a.id === app)?.displayName ?? app;
  const target = targets.find((t) => t.appIds.includes(app));
  const remaining = target ? statusOf(target).remaining : null;
  const amount = Number(minutes) || 5;

  const notNow = () => {
    track('mindful_pause_result', { app_id: serverAppId(config, app), opened: false });
    router.back();
  };
  const open = () => {
    track('mindful_pause_result', { app_id: serverAppId(config, app), opened: true });
    const res = addUsage(app, amount);
    if (res.blocked) router.replace({ pathname: '/blocked', params: { target: res.blocked.key } });
    else router.back();
  };

  return (
    <Screen
      footer={
        <View style={styles.actions}>
          {/* Leaving is the easy, primary choice. */}
          <Button label={t('common.notNow')} onPress={notNow} />
          <Button variant="quiet" disabled={left > 0} label={left > 0 ? t('pause.openIn', { app: name, count: left }) : t('pause.open', { app: name })} onPress={open} />
        </View>
      }
    >
      <View style={styles.hero}>
        <Breathe size={160}>
          <Icon name="unlock" size={36} color={p.ink} text={type.title} />
        </Breathe>
        <Text muted style={styles.center} accessibilityLabel={t('pause.slow')}>
          {reduce ? t('pause.slow') : phase === 'in' ? t('pause.in') : t('pause.out')}
        </Text>
        <Text variant="title" accessibilityRole="header" style={styles.center}>
          {t('pause.why', { app: name })}
        </Text>
        {remaining !== null ? (
          <Text muted style={styles.center}>
            {t('pause.left', { time: formatMinutes(remaining) })}
          </Text>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { gap: space.md, marginTop: space.xl, alignItems: 'center' },
  center: { textAlign: 'center' },
  actions: { gap: space.sm },
});
