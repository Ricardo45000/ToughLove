import MaskedViewImpl from '@react-native-masked-view/masked-view';
import type { ComponentType, ReactElement, ReactNode } from 'react';
import { StyleSheet, View, type ViewProps, type ViewStyle } from 'react-native';

// The package's .d.ts targets pre-0.88 RN class types; the runtime is fine.
const MaskedView = MaskedViewImpl as unknown as ComponentType<ViewProps & { maskElement: ReactElement }>;

/**
 * Fades the left/right edges of a horizontal carousel so cards dissolve
 * instead of being hard-clipped. Native equivalent of
 *   mask: linear-gradient(90deg, transparent, black 15% 85%, transparent)
 * (RN has no CSS `mask`, so a MaskedView with a gradient alpha mask is used.)
 */
export const EDGE_FADE_MASK = 'linear-gradient(90deg, transparent, black 15%, black 85%, transparent)';

export function EdgeFade({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return (
    <MaskedView style={style} maskElement={<View style={[StyleSheet.absoluteFill, { experimental_backgroundImage: EDGE_FADE_MASK }]} />}>
      {children}
    </MaskedView>
  );
}
