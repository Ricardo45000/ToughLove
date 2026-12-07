import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View } from 'react-native';
import { formatMinutes } from '@/experience/format';
import { Icon } from './Icon';
import { Text } from './Text';
import { hit, innerRadius, radius, space, type, usePalette } from './theme';
import { t } from '@/i18n';

const PAD = 4;

/** Minutes picker in fixed steps (5/10/15 from config). No typing. */
export function Stepper({
  label,
  value,
  onChange,
  step,
  min,
  max,
  format = formatMinutes,
  unit = t('stepper.aDay'),
  valueText,
  wrap = false,
}: {
  label: string;
  /** Display of the value (default: a duration). */
  format?: (v: number) => string;
  /** Small text under the value. */
  unit?: string;
  /** Screen-reader value (default: "N minutes a day"). */
  valueText?: (v: number) => string;
  /** Go round from max back to min (times of day). */
  wrap?: boolean;
  value: number;
  onChange: (v: number) => void;
  step: number;
  min: number;
  max: number;
}) {
  const p = usePalette();
  const set = (v: number) => {
    const span = max - min + step;
    const next = wrap ? ((((v - min) % span) + span) % span) + min : Math.min(max, Math.max(min, v));
    if (next !== value) {
      Haptics.selectionAsync().catch(() => undefined);
      onChange(next);
    }
  };
  const button = (dir: -1 | 1) => {
    const disabled = !wrap && (dir < 0 ? value <= min : value >= max);
    return (
      <Pressable
        onPress={() => set(value + dir * step)}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={dir < 0 ? t('stepper.less', { time: formatMinutes(step) }) : t('stepper.more', { time: formatMinutes(step) })}
        style={({ pressed }) => [styles.btn, { backgroundColor: p.raised, opacity: disabled ? 0.35 : pressed ? 0.7 : 1 }]}
      >
        <Icon name={dir < 0 ? 'minus' : 'plus'} color={p.ink} text={type.heading} />
      </Pressable>
    );
  };
  return (
    <View
      style={styles.wrap}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: valueText ? valueText(value) : t('settings.limitLine', { apps: label, time: formatMinutes(value) }) }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => set(value + (e.nativeEvent.actionName === 'increment' ? step : -step))}
    >
      <Text variant="small" muted>
        {label}
      </Text>
      <View style={[styles.track, { backgroundColor: p.surface, borderColor: p.line }]}>
        {button(-1)}
        <View style={styles.value}>
          <Text variant="heading">{format(value)}</Text>
          {unit ? (
            <Text variant="small" muted>
              {unit}
            </Text>
          ) : null}
        </View>
        {button(1)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.xs },
  track: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.md, borderWidth: 1, padding: PAD },
  // Concentric with the track: inner radius = outer radius − padding.
  btn: { width: hit.primaryHeight, height: hit.primaryHeight, borderRadius: innerRadius(radius.md, PAD), alignItems: 'center', justifyContent: 'center' },
  value: { flex: 1, alignItems: 'center' },
});
