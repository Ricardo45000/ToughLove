import { router } from 'expo-router';
import { Platform, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, useReducedMotion } from 'react-native-reanimated';
import { AccountLinks, QuietLink } from '@/auth/AccountLinks';
import { useConfig } from '@/config/ConfigProvider';
import { useExperience } from '@/experience/ExperienceProvider';
import { track } from '@/lib/analytics';
import { Button } from '@/ui/Button';
import { OptionRow } from '@/ui/OptionRow';
import { Screen } from '@/ui/Screen';
import { Surface } from '@/ui/Surface';
import { Text } from '@/ui/Text';
import { motion, space } from '@/ui/theme';
import { t, tc } from '@/i18n';
import { useLanguage } from '@/i18n/LanguageProvider';

/**
 * A gentle "maybe not yet", as a closed loop:
 * 1. free alternatives and an unticked opt-in to one check-in email (GDPR
 *    consent), with Done as the one suggested action;
 * 2. after Done, a short closing screen that asks nothing more.
 * "Continue anyway" stays available on both, as a small quiet link: we don't
 * push people away, and store reviewers must never hit a dead end.
 * Apps can't close themselves on iOS, so the loop ends on a finished screen.
 * Both screens keep sign-out and account deletion in reach: people who stop
 * here never see Settings (Apple 5.1.1(v), Play account deletion).
 */
export default function NotReady() {
  useLanguage();
  const { config } = useConfig();
  const { state, setCheckBack, continueAnyway, closeNotReady } = useExperience();
  const reduceMotion = useReducedMotion();
  const nr = config.onboarding.notReady;
  const closed = !!state.onboarding.closed;

  const onContinue = () => {
    track('not_ready_continued', { from: closed ? 'closed' : 'alternatives' });
    continueAnyway();
    router.replace('/onboarding/permission');
  };
  // Small and muted on purpose, but still a full 48 pt touch target.
  const continueLink = <QuietLink label={t('notReady.continue')} onPress={onContinue} />;

  if (closed) {
    return (
      <Screen
        footer={
          <>
            {continueLink}
            <AccountLinks />
          </>
        }
      >
        <Animated.View entering={reduceMotion ? undefined : FadeIn.duration(motion.confirm)} style={styles.closed}>
          <Text variant="title" accessibilityRole="header">
            {t('notReady.closedTitle')}
          </Text>
          <Text muted>{t('notReady.closedBody')}</Text>
          <Text muted accessibilityLiveRegion="polite">
            {state.onboarding.checkBack ? t('notReady.closedCheckIn') : t('notReady.closedNoEmail')}
          </Text>
          {state.onboarding.checkBack ? (
            <View style={styles.start}>
              <QuietLink label={t('notReady.stopEmail')} onPress={() => setCheckBack(false)} />
            </View>
          ) : null}
        </Animated.View>
      </Screen>
    );
  }

  return (
    <Screen
      footer={
        <>
          <Button label={t('notReady.done')} onPress={closeNotReady} />
          {continueLink}
          <AccountLinks />
        </>
      }
    >
      <Text variant="title" accessibilityRole="header">
        {tc('notReady.title', nr.title)}
      </Text>
      <Text muted>{tc('notReady.body', nr.body)}</Text>

      <View style={styles.list}>
        {nr.freeAlternatives.map((a, i) => (
          <Surface key={a.title}>
            <Text variant="heading">{tc(`notReady.alt${i}.title`, a.title)}</Text>
            <Text muted>{altBody(a, i)}</Text>
          </Surface>
        ))}
      </View>

      <OptionRow
        multi
        label={tc('notReady.checkBack', nr.checkBackLabel)}
        detail={t('notReady.oneEmail')}
        selected={state.onboarding.checkBack}
        onPress={() => setCheckBack(!state.onboarding.checkBack)}
      />
      {state.onboarding.checkBack ? (
        <Text variant="small" muted accessibilityLiveRegion="polite">
          {t('notReady.thanks', { count: Math.round(nr.checkBackAfterDays / 7) })}
        </Text>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.sm },
  closed: { gap: space.md, paddingTop: space.xxl },
  start: { alignItems: 'flex-start' },
});

/** The platform's own wording when the config has it, so each store only sees its own OS named. */
function altBody(a: { body: string; ios?: string; android?: string }, i: number): string {
  if (Platform.OS === 'ios' && a.ios) return tc(`notReady.alt${i}.ios`, a.ios);
  if (Platform.OS === 'android' && a.android) return tc(`notReady.alt${i}.android`, a.android);
  return tc(`notReady.alt${i}.body`, a.body);
}
