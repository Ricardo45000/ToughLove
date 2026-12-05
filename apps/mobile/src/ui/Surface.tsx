import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { radius, space, usePalette } from './theme';

/** Content card: surface colour + translucent border. */
export function Surface({ children, style, raised }: { children: ReactNode; style?: ViewStyle | ViewStyle[]; raised?: boolean }) {
  const p = usePalette();
  return (
    <View style={[styles.card, { backgroundColor: raised ? p.raised : p.surface, borderColor: p.line, boxShadow: raised ? p.raisedShadow : undefined }, style]}>
      {children}
    </View>
  );
}

export const SURFACE_PADDING = space.md;

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, borderWidth: 1, padding: SURFACE_PADDING, gap: space.sm },
});
