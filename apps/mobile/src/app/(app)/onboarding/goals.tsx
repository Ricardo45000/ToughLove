import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useConfig } from '@/config/ConfigProvider';
import { useExperience } from '@/experience/ExperienceProvider';
import { formatMinutes } from '@/experience/format';
import { potentialWeeklyReclaim } from '@/experience/insights';
import { dailyAllowance } from '@/experience/limits';
import { SetupProgress } from '@/experience/SetupProgress';
import { Button } from '@/ui/Button';
import { OptionRow } from '@/ui/OptionRow';
import { Screen } from '@/ui/Screen';
import { Surface } from '@/ui/Surface';
import { Text } from '@/ui/Text';
import { TextField } from '@/ui/TextField';
import { space } from '@/ui/theme';

/** Up to three goals (in the order picked = priority) plus one free-text line. */
export default function Goals() {
  const { config } = useConfig();
  const { state, saveGoals, baseline } = useExperience();
  const g = config.onboarding.goals;
  const [picked, setPicked] = useState<string[]>(state.goals.categories);
  const [freeText, setFreeText] = useState(state.goals.freeText);

  const weekly = state.limits ? potentialWeeklyReclaim(baseline, dailyAllowance(state.limits)) : 0;
  const toggle = (id: string) =>
    setPicked((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : cur.length >= g.maxSelections ? cur : [...cur, id]));

  const onContinue = () => {
    saveGoals(picked, freeText);
    router.push('/onboarding/paywall');
  };

  return (
    <Screen footer={<Button label="Continue" onPress={onContinue} disabled={picked.length === 0 && !freeText.trim()} />}>
      <SetupProgress step="goals" />
      <Text variant="title" accessibilityRole="header">
        What’s the time for?
      </Text>
      <Text muted>Pick up to {g.maxSelections}. We’ll remind you on the lock screen, nowhere else.</Text>

      {weekly > 0 ? (
        <Surface>
          <Text variant="small" muted>
            If you keep to your limit
          </Text>
          <Text variant="heading">About {formatMinutes(weekly)} back each week</Text>
          <Text variant="small" muted>
            Compared with a typical {formatMinutes(baseline)} a day on these apps.
          </Text>
        </Surface>
      ) : null}

      <View style={styles.list}>
        {g.categories.map((c) => {
          const index = picked.indexOf(c.id);
          return (
            <OptionRow
              key={c.id}
              multi
              label={c.label}
              detail={index >= 0 && picked.length > 1 ? `Priority ${index + 1}` : undefined}
              selected={index >= 0}
              disabled={index < 0 && picked.length >= g.maxSelections}
              onPress={() => toggle(c.id)}
            />
          );
        })}
      </View>

      <TextField label={`${g.freeTextPrompt} (optional)`} value={freeText} onChangeText={(t) => setFreeText(t.slice(0, 500))} maxLength={500} />
    </Screen>
  );
}

const styles = StyleSheet.create({ list: { gap: space.sm } });
