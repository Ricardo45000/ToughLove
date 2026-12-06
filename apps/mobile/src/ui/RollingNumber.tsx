import { useEffect, useRef, useState } from 'react';
import type { ComponentProps } from 'react';
import { useReducedMotion } from 'react-native-reanimated';
import { Text } from './Text';
import { motion } from './theme';

/**
 * Counts from the previous value to the new one over `motion.confirm` ms,
 * easing out. Jumps straight to the value when Reduce Motion is on. Screen
 * readers only ever get the final text.
 */
export function RollingNumber({ value, format, ...rest }: Omit<ComponentProps<typeof Text>, 'children'> & { value: number; format: (n: number) => string }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  const reduce = useReducedMotion();

  useEffect(() => {
    const start = from.current;
    from.current = value;
    if (reduce || start === value) return setShown(value);
    let frame = 0;
    const t0 = Date.now();
    const tick = () => {
      const k = Math.min(1, (Date.now() - t0) / motion.confirm);
      const eased = 1 - (1 - k) ** 3;
      setShown(Math.round(start + (value - start) * eased));
      if (k < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, reduce]);

  return (
    <Text {...rest} accessibilityLabel={format(value)}>
      {format(shown)}
    </Text>
  );
}
