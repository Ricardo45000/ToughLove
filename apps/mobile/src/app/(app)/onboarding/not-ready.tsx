import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useConfig } from '@/config/ConfigProvider';
import { useExperience } from '@/experience/ExperienceProvider';
import { Button } from '@/ui/Button';
import { OptionRow } from '@/ui/OptionRow';
import { Screen } from '@/ui/Screen';
import { Surface } from '@/ui/Surface';
import { Text } from '@/ui/Text';
import { space } from '@/ui/theme';
import { t, tc } from '@/i18n';
import { useLanguage } from '@/i18n/LanguageProvider';

/**
 * A gentle "maybe not yet": free alternatives, an unticked opt-in to be
 * contacted later (GDPR consent), and the choice to continue anyway.
 */
export default function NotReady() {
  useLanguage();
  const { config } = useConfig();
  const { state, setCheckBack, continueAnyway } = useExperience();
  const nr = config.onboarding.notReady;

  return (
    <Screen
      footer={
        <>
          <Button
            variant="secondary"
            label={t('notReady.continue')}
            onPress={() => {
              continueAnyway();
              router.replace('/onboarding/permission');
            }}
          />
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
            <Text muted>{tc(`notReady.alt${i}.body`, a.body)}</Text>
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

const styles = StyleSheet.create({ list: { gap: space.sm } });
