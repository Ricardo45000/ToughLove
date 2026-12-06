import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { usePalette } from './theme';

/** One breath in, one out: about 5 s each, a resting breathing pace. */
export const BREATH_MS = 5000;

/**
 * A soft ring that slowly breathes around its child (the lock icon). Neutral
 * surfaces and hairlines only: the lock screen uses no accent colour.
 * Static when Reduce Motion is on. Decorative, hidden from screen readers.
 */
export function Breathe({ size = 112, children }: { size?: number; children: ReactNode }) {
  const p = usePalette();
  const reduce = useReducedMotion();
  const t = useSharedValue(0);

  useEffect(() => {
    if (reduce) {
      cancelAnimation(t);
      t.value = 0.5;
      return;
    }
    t.value = withRepeat(withTiming(1, { duration: BREATH_MS, easing: Easing.inOut(Easing.sin) }), -1, true);
    return () => cancelAnimation(t);
  }, [reduce, t]);

  const halo = useAnimatedStyle(() => ({
    transform: [{ scale: 0.82 + t.value * 0.18 }],
    opacity: 0.55 + t.value * 0.45,
  }));

  return (
    <View aria-hidden style={[styles.box, { width: size, height: size }]}>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          { borderRadius: size / 2, backgroundColor: p.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: p.line },
          halo,
        ]}
      />
      <View style={[styles.core, { width: size * 0.6, height: size * 0.6, borderRadius: size * 0.3, backgroundColor: p.raised, borderColor: p.line }]}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  core: { alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth },
});
