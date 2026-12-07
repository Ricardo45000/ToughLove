import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { deviceLocale, LANGUAGE_NAMES, LOCALES, t, type LanguageChoice } from '@/i18n';
import { useLanguage } from '@/i18n/LanguageProvider';
import { Icon } from './Icon';
import { OptionRow } from './OptionRow';
import { Text } from './Text';
import { hit, radius, space, usePalette } from './theme';

/**
 * Language: follows the phone by default. Collapsed to one row (most people
 * never change it); opening it shows the choices as a radio list.
 */
export function LanguagePicker() {
  const p = usePalette();
  const { choice, locale, setChoice } = useLanguage();
  const [open, setOpen] = useState(false);
  const systemLabel = t('language.system', { name: LANGUAGE_NAMES[deviceLocale()] });
  const options: { id: LanguageChoice; label: string }[] = [
    { id: 'system', label: systemLabel },
    ...LOCALES.map((l) => ({ id: l, label: LANGUAGE_NAMES[l] })),
  ];
  const current = choice === 'system' ? systemLabel : LANGUAGE_NAMES[locale];
  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={() => setOpen((o) => !o)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${t('language.title')}: ${current}`}
        style={({ pressed }) => [styles.row, { borderColor: p.line, backgroundColor: p.surface, opacity: pressed ? 0.85 : 1 }]}
      >
        <View style={styles.text}>
          <Text>{t('language.title')}</Text>
          <Text variant="small" muted>
            {current}
          </Text>
        </View>
        <View style={{ transform: [{ rotate: open ? '90deg' : '0deg' }] }}>
          <Icon name="chevron" size={20} color={p.muted} />
        </View>
      </Pressable>
      {open ? (
        <View accessibilityRole="radiogroup" style={styles.list}>
          {options.map((o) => (
            <OptionRow key={o.id} label={o.label} selected={choice === o.id} onPress={() => setChoice(o.id)} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm },
  list: { gap: space.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: hit.minTarget,
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  text: { flex: 1, gap: 2 },
});
