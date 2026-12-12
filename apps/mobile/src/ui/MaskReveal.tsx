import { useEffect, useState, type ReactNode } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { motion } from './theme';

/**
 * Reveals its content through a mask instead of a plain fade: the content
 * rises into view from behind its own baseline (the clipping box is the mask)
 * and sharpens from a slight blur. Used for rare moments only (tip 7), such as
 * the weekly "time reclaimed". With `play` false, or Reduce Motion on, the
 * content simply shows.
 */
export function MaskReveal({ play, children, delay = 150, onDone }: { play: boolean; children: ReactNode; delay?: number; onDone?: () => void }) {
  const reduce = useReducedMotion();
  const animate = play && !reduce;
  const [height, setHeight] = useState(0);
  const k = useSharedValue(animate ? 0 : 1);

  useEffect(() => {
    if (!animate) {
      k.value = 1;
      return;
    }
    if (!height) return;
    k.value = 0;
    k.value = withDelay(delay, withTiming(1, { duration: motion.confirm * 1.5, easing: Easing.out(Easing.cubic) }));
    const timer = setTimeout(() => onDone?.(), delay + motion.confirm * 1.5);
    return () => clearTimeout(timer);
    // onDone is a callback for the end only; restarting on its identity would replay.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animate, height, delay, k]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - k.value) * height }],
    filter: [{ blur: 3 * (1 - k.value) }],
  }));

  const onLayout = (e: LayoutChangeEvent) => setHeight(Math.ceil(e.nativeEvent.layout.height));

  return (
    <View style={{ overflow: 'hidden' }} onLayout={onLayout}>
      <Animated.View style={[style, animate && !height ? { opacity: 0 } : null]}>{children}</Animated.View>
    </View>
  );
}
