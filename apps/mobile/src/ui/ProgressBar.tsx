import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { motion, usePalette } from './theme';

/** Thin, calm progress indicator for multi-step flows (onboarding). */
export function ProgressBar({ step, total }: { step: number; total: number }) {
  const p = usePalette();
  const reduce = useReducedMotion();
  const fraction = total > 0 ? Math.min(1, Math.max(0, step / total)) : 0;
  const progress = useSharedValue(fraction);

  useEffect(() => {
    progress.value = reduce ? fraction : withTiming(fraction, { duration: motion.calm });
  }, [fraction, reduce, progress]);

  const fill = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));
  return (
    <View
      style={[styles.track, { backgroundColor: p.line }]}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: total, now: step, text: `Step ${step} of ${total}` }}
    >
      <Animated.View style={[styles.fill, { backgroundColor: p.accent }, fill]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 4, borderRadius: 2, overflow: 'hidden' },
  fill: { height: 4, borderRadius: 2 },
});
