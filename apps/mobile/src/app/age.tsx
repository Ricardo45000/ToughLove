import { Redirect, router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { meetsMinimumAge, writeAgeGate } from '@/auth/ageGate';
import { useAuth } from '@/auth/AuthProvider';
import { useConfig } from '@/config/ConfigProvider';
import { track } from '@/lib/analytics';
import { Button } from '@/ui/Button';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';
import { space } from '@/ui/theme';
import { WheelPicker } from '@/ui/WheelPicker';
import { intlLocale, t } from '@/i18n';
import { useLanguage } from '@/i18n/LanguageProvider';


/**
 * 18+ gate, shown before any account is created. Only month + year are asked
 * and only the pass/fail outcome is stored.
 */
export default function AgeGateScreen() {
  useLanguage();
  const { config } = useConfig();
  const { ageGate, setAgeGate } = useAuth();
  const thisYear = new Date().getFullYear();
  const years = useMemo(() => Array.from({ length: 100 }, (_, i) => ({ value: thisYear - i, label: String(thisYear - i) })), [thisYear]);
  const months = useMemo(
    () => Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: new Date(2000, i, 1).toLocaleDateString(intlLocale(), { month: 'short' }) })),
    [],
  );
  // Starts at the current year, not an adult one: people pick their own year rather than accept a passing default.
  const [year, setYear] = useState(thisYear);
  const [month, setMonth] = useState(1);

  // A previous under-age declaration sticks; don't offer a retry.
  if (ageGate?.passed === false) return <Redirect href="/not-eligible" />;

  const submit = async () => {
    const minimumAge = config.legal.minimumAge;
    const passed = meetsMinimumAge(year, month, minimumAge);
    const record = { passed, minimumAge, at: new Date().toISOString() };
    await writeAgeGate(record);
    // Nothing is recorded about people who don't pass.
    if (passed) track('age_gate_result', { passed });
    setAgeGate(record);
    if (!passed) router.replace('/not-eligible');
  };

  return (
    <Screen footer={<Button label={t('common.continue')} onPress={submit} />}>
      <Text variant="title" accessibilityRole="header">
        {t('age.title')}
      </Text>
      <Text muted>{t('age.body', { age: config.legal.minimumAge })}</Text>
      <View style={styles.row}>
        <WheelPicker label={t('age.month')} items={months} value={month} onChange={setMonth} />
        <WheelPicker label={t('age.year')} items={years} value={year} onChange={setYear} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', gap: space.md, marginTop: space.md } });
