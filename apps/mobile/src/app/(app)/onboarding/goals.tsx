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
import { t, tc } from '@/i18n';
import { useLanguage } from '@/i18n/LanguageProvider';

/** Up to three goals (in the order picked = priority) plus one free-text line. */
export default function Goals() {
  useLanguage();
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
    <Screen footer={<Button label={t('common.continue')} onPress={onContinue} disabled={picked.length === 0 && !freeText.trim()} />}>
      <SetupProgress step="goals" />
      <Text variant="title" accessibilityRole="header">
        {t('goals.title')}
      </Text>
      <Text muted>{t('goals.body', { count: g.maxSelections })}</Text>

      {weekly > 0 ? (
        <Surface>
          <Text variant="small" muted>
            {t('goals.ifKeep')}
          </Text>
          <Text variant="heading">{t('goals.back', { time: formatMinutes(weekly) })}</Text>
          <Text variant="small" muted>
            {t('goals.compared', { time: formatMinutes(baseline) })}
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
              label={tc(`goal.${c.id}`, c.label)}
              detail={index >= 0 && picked.length > 1 ? t('goals.priority', { n: index + 1 }) : undefined}
              selected={index >= 0}
              disabled={index < 0 && picked.length >= g.maxSelections}
              onPress={() => toggle(c.id)}
            />
          );
        })}
      </View>

      <TextField label={t('goals.freeText', { prompt: tc('goals.freeTextPrompt', g.freeTextPrompt) })} value={freeText} onChangeText={(t) => setFreeText(t.slice(0, 500))} maxLength={500} />
    </Screen>
  );
}

const styles = StyleSheet.create({ list: { gap: space.sm } });
