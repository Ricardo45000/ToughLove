import { Pressable, StyleSheet, View } from 'react-native';
import { Icon } from './Icon';
import { IconSwap } from './IconSwap';
import { Text } from './Text';
import { hit, innerRadius, radius, space, usePalette } from './theme';

/**
 * A full-width choice (Fitts's law: the whole row is the target). The
 * indicator crossfades with a blur between empty and checked (IconSwap).
 * Selection is instant: choosing options is the most frequent action here.
 */
export function OptionRow({
  label,
  detail,
  selected,
  onPress,
  multi,
  disabled,
}: {
  label: string;
  detail?: string;
  selected: boolean;
  onPress: () => void;
  multi?: boolean;
  disabled?: boolean;
}) {
  const p = usePalette();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole={multi ? 'checkbox' : 'radio'}
      accessibilityState={{ checked: selected, disabled: !!disabled }}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: selected ? p.raised : p.surface, borderColor: selected ? p.accent : p.line, opacity: disabled ? 0.4 : pressed ? 0.85 : 1 },
      ]}
    >
      <View style={styles.text}>
        <Text>{label}</Text>
        {detail ? (
          <Text variant="small" muted>
            {detail}
          </Text>
        ) : null}
      </View>
      <IconSwap id={selected ? 'on' : 'off'}>
        {selected ? <Icon name="check" color={p.accent} onColor={p.accentInk} /> : <Icon name="circle" color={p.muted} />}
      </IconSwap>
    </Pressable>
  );
}

export const OPTION_RADIUS = radius.md;
/** For anything rounded inside an option row. */
export const OPTION_INNER_RADIUS = innerRadius(radius.md, space.md);

const styles = StyleSheet.create({
  row: {
    minHeight: hit.primaryHeight,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: space.md,
    paddingVertical: space.sm + 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  text: { flex: 1, gap: 2 },
});
