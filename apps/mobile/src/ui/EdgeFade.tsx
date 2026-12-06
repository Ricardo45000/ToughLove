import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { usePalette } from './theme';

/**
 * Fades the left/right edges of a horizontal carousel so cards dissolve
 * instead of being hard-clipped. Web equivalent:
 *   mask: linear-gradient(90deg, transparent, black 15% 85%, transparent)
 * React Native has no CSS `mask`, and an alpha mask (MaskedView) can render
 * nothing on some platforms, so we draw the page background over the outer
 * 15% on each side, fading to the same colour at zero alpha. On the
 * solid page background this looks identical to a mask.
 */
export const EDGE_FADE_WIDTH = '15%';

export function EdgeFade({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const p = usePalette();
  const edge = (dir: 'left' | 'right') => (
    <View
      pointerEvents="none"
      style={[
        styles.edge,
        dir === 'left' ? styles.left : styles.right,
        { experimental_backgroundImage: `linear-gradient(${dir === 'left' ? '90deg' : '270deg'}, ${p.bg}, ${p.bgClear})` },
      ]}
    />
  );
  return (
    <View style={style}>
      {children}
      {edge('left')}
      {edge('right')}
    </View>
  );
}

const styles = StyleSheet.create({
  edge: { position: 'absolute', top: 0, bottom: 0, width: EDGE_FADE_WIDTH },
  left: { left: 0 },
  right: { right: 0 },
});
