import { useEffect, useRef } from 'react';
import { ScrollView, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollViewInstance } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Text } from './Text';
import { innerRadius, radius, usePalette } from './theme';

const ROW = 44;
const VISIBLE = 5;
const BAND_INSET = 6;

/** Snap-scrolling picker — no typed numbers. Values are strings for display, ids for state. */
export function WheelPicker<T extends string | number>({
  items,
  value,
  onChange,
  label,
}: {
  items: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  const p = usePalette();
  const ref = useRef<ScrollViewInstance>(null);
  const index = Math.max(0, items.findIndex((i) => i.value === value));
  const lastIndex = useRef(index);

  useEffect(() => {
    ref.current?.scrollTo({ y: index * ROW, animated: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.min(items.length - 1, Math.max(0, Math.round(e.nativeEvent.contentOffset.y / ROW)));
    const item = items[i];
    if (item && i !== lastIndex.current) {
      lastIndex.current = i;
      Haptics.selectionAsync().catch(() => undefined);
      onChange(item.value);
    }
  };

  return (
    <View
      style={[styles.wrap, { borderColor: p.line, backgroundColor: p.surface }]}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: items[index]?.label }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => {
        const next = e.nativeEvent.actionName === 'increment' ? index + 1 : index - 1;
        const item = items[next];
        if (item) {
          ref.current?.scrollTo({ y: next * ROW, animated: true });
          lastIndex.current = next;
          onChange(item.value);
        }
      }}
    >
      <View pointerEvents="none" style={[styles.selection, { backgroundColor: p.line }]} />
      <ScrollView
        ref={ref}
        showsVerticalScrollIndicator={false}
        snapToInterval={ROW}
        decelerationRate="fast"
        onMomentumScrollEnd={onEnd}
        onScrollEndDrag={onEnd}
        contentContainerStyle={{ paddingVertical: ROW * Math.floor(VISIBLE / 2) }}
      >
        {items.map((item) => (
          <View key={String(item.value)} style={styles.row}>
            <Text muted={item.value !== value} variant={item.value === value ? 'heading' : 'body'}>
              {item.label}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { height: ROW * VISIBLE, flex: 1, borderRadius: radius.md, borderWidth: 1, overflow: 'hidden' },
  selection: {
    position: 'absolute',
    left: BAND_INSET,
    right: BAND_INSET,
    top: ROW * Math.floor(VISIBLE / 2),
    height: ROW,
    // Nested corners: inner radius = outer radius − inset.
    borderRadius: innerRadius(radius.md, BAND_INSET),
  },
  row: { height: ROW, alignItems: 'center', justifyContent: 'center' },
});
