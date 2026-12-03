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

/**
 * A gentle "maybe not yet": free alternatives, an unticked opt-in to be
 * contacted later (GDPR consent), and the choice to continue anyway.
 */
export default function NotReady() {
  const { config } = useConfig();
  const { state, setCheckBack, continueAnyway } = useExperience();
  const nr = config.onboarding.notReady;

  return (
    <Screen
      footer={
        <>
          <Button
            variant="secondary"
            label="Continue anyway"
            onPress={() => {
              continueAnyway();
              router.replace('/onboarding/permission');
            }}
          />
        </>
      }
    >
      <Text variant="title" accessibilityRole="header">
        {nr.title}
      </Text>
      <Text muted>{nr.body}</Text>

      <View style={styles.list}>
        {nr.freeAlternatives.map((a) => (
          <Surface key={a.title}>
            <Text variant="heading">{a.title}</Text>
            <Text muted>{a.body}</Text>
          </Surface>
        ))}
      </View>

      <OptionRow
        multi
        label={nr.checkBackLabel}
        detail="We’ll send one email. Nothing else, and you can say no."
        selected={state.onboarding.checkBack}
        onPress={() => setCheckBack(!state.onboarding.checkBack)}
      />
      {state.onboarding.checkBack ? (
        <Text variant="small" muted accessibilityLiveRegion="polite">
          Thanks. We’ll check in once in about {Math.round(nr.checkBackAfterDays / 7)} weeks.
        </Text>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({ list: { gap: space.sm } });
