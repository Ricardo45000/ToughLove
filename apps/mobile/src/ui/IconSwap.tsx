import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { motion } from './theme';

/**
 * Crossfades between icons instead of a hard swap. The outgoing icon fades,
 * shrinks slightly and blurs (filter: blur(4px)); the incoming icon does the
 * reverse. `filter` is supported on iOS and Android in RN 0.88.
 *
 * Usage: <IconSwap id={locked ? 'lock' : 'unlock'}>{locked ? <LockIcon/> : <UnlockIcon/>}</IconSwap>
 */
export function IconSwap({ id, children, size = 24 }: { id: string; children: ReactNode; size?: number }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState<{ id: string; node: ReactNode }>({ id, node: children });
  const [leaving, setLeaving] = useState<{ id: string; node: ReactNode } | null>(null);
  const t = useSharedValue(1); // 0 → 1 as the new icon takes over

  // Adjust state while rendering when `id` changes (no effect round-trip).
  if (id !== shown.id) {
    setLeaving(reduce ? null : shown);
    setShown({ id, node: children });
  }

  useEffect(() => {
    if (!leaving) return;
    t.value = 0;
    t.value = withTiming(1, { duration: motion.calm, easing: Easing.out(Easing.cubic) });
    const timer = setTimeout(() => setLeaving(null), motion.calm + 20);
    return () => clearTimeout(timer);
  }, [leaving, t]);

  const outgoing = useAnimatedStyle(() => ({
    opacity: 1 - t.value,
    transform: [{ scale: 1 - 0.25 * t.value }],
    filter: [{ blur: 4 * t.value }],
  }));
  const incoming = useAnimatedStyle(() => ({
    opacity: t.value,
    transform: [{ scale: 0.75 + 0.25 * t.value }],
    filter: [{ blur: 4 * (1 - t.value) }],
  }));

  return (
    <View style={{ width: size, height: size }}>
      {leaving ? (
        <Animated.View key={`out-${leaving.id}`} style={[StyleSheet.absoluteFill, styles.center, outgoing]} importantForAccessibility="no-hide-descendants">
          {leaving.node}
        </Animated.View>
      ) : null}
      <Animated.View key={`in-${id}`} style={[StyleSheet.absoluteFill, styles.center, leaving ? incoming : null]}>
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({ center: { alignItems: 'center', justifyContent: 'center' } });
