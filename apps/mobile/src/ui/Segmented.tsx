import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from './Text';
import { hit, innerRadius, radius, space, usePalette } from './theme';

const PAD = 4;

/** Two or three mutually exclusive choices (Hick's law: keep it to a few). */
export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  const p = usePalette();
  return (
    <View style={[styles.track, { backgroundColor: p.surface, borderColor: p.line }]} accessibilityRole="radiogroup">
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            style={[styles.item, selected && { backgroundColor: p.raised, boxShadow: p.raisedShadow }]}
          >
            <Text variant="small" style={{ fontWeight: selected ? '600' : '400' }}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', borderRadius: radius.md, borderWidth: 1, padding: PAD, gap: PAD },
  item: { flex: 1, minHeight: hit.minTarget, borderRadius: innerRadius(radius.md, PAD), alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.sm },
});
