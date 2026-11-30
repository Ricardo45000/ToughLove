import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { Text } from './Text';
import { hit, iconStroke, motion, radius, space, usePalette } from './theme';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const CHECK_LENGTH = 24;
const LABEL = { fontSize: 17, fontWeight: '600' as const };
const CHECK_SIZE = 20;
/** Check mark stroke matches the label's weight (Semibold 17). */
const CHECK_STROKE = iconStroke(LABEL, CHECK_SIZE);

type Props = {
  label: string;
  /** Return `true` to show the confirm animation (check draws in, button pulses). */
  onPress: () => void | boolean | Promise<void | boolean>;
  variant?: 'primary' | 'secondary' | 'quiet';
  disabled?: boolean;
  /** Label shown in the confirmed state, e.g. "Saved". */
  confirmLabel?: string;
  style?: ViewStyle;
  accessibilityHint?: string;
};

/**
 * Primary action button.
 * - Press feedback is instant (no animation): it's the most frequently used control.
 * - Async work shows a spinner immediately, so a slow server never leaves the
 *   tap unacknowledged (Doherty threshold).
 * - Success can "pulse to confirm": the check mark draws in, then the button
 *   pulses once. Respects Reduce Motion.
 * - Full-width, 56pt tall by default (Fitts's law).
 */
export function Button({ label, onPress, variant = 'primary', disabled, confirmLabel, style, accessibilityHint }: Props) {
  const p = usePalette();
  const reduceMotion = useReducedMotion();
  const [state, setState] = useState<'idle' | 'loading' | 'confirmed'>('idle');
  const mounted = useRef(true);
  const scale = useSharedValue(1);
  const draw = useSharedValue(CHECK_LENGTH);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const confirm = () => {
    setState('confirmed');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    if (reduceMotion) {
      draw.value = 0;
    } else {
      draw.value = CHECK_LENGTH;
      draw.value = withTiming(0, { duration: motion.calm, easing: Easing.out(Easing.cubic) });
      scale.value = withSequence(
        withTiming(1, { duration: motion.calm }),
        withSpring(1.04, { damping: 8, stiffness: 300 }),
        withSpring(1, { damping: 12, stiffness: 220 }),
      );
    }
    setTimeout(() => mounted.current && setState('idle'), 1400);
  };

  const handlePress = async () => {
    if (state !== 'idle' || disabled) return;
    const result = onPress();
    if (result instanceof Promise) {
      setState('loading');
      try {
        const ok = await result;
        if (!mounted.current) return;
        if (ok === true && confirmLabel) confirm();
        else setState('idle');
      } catch {
        if (mounted.current) setState('idle');
      }
    } else if (result === true && confirmLabel) {
      confirm();
    }
  };

  const pulseStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const checkProps = useAnimatedProps(() => ({ strokeDashoffset: draw.value }));

  const bg = variant === 'primary' ? p.accent : variant === 'secondary' ? p.surface : 'transparent';
  const fg = variant === 'primary' ? p.accentInk : p.ink;
  const border = variant === 'secondary' ? p.line : 'transparent';
  const inactive = disabled || state === 'loading';

  return (
    <Animated.View style={[pulseStyle, style]}>
      <Pressable
        onPress={handlePress}
        disabled={inactive}
        accessibilityRole="button"
        accessibilityLabel={state === 'confirmed' && confirmLabel ? confirmLabel : label}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled: !!disabled, busy: state === 'loading' }}
        style={({ pressed }) => [
          styles.base,
          { backgroundColor: bg, borderColor: border, opacity: disabled ? 0.4 : pressed ? 0.85 : 1 },
          variant === 'quiet' && styles.quiet,
        ]}
      >
        {state === 'loading' ? (
          <ActivityIndicator color={fg} />
        ) : state === 'confirmed' && confirmLabel ? (
          <View style={styles.row}>
            <Svg width={CHECK_SIZE} height={CHECK_SIZE} viewBox={`0 0 ${CHECK_SIZE} ${CHECK_SIZE}`}>
              <AnimatedPath
                d="M4 10.5 L8.5 15 L16 6"
                stroke={fg}
                strokeWidth={CHECK_STROKE}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                strokeDasharray={CHECK_LENGTH}
                animatedProps={checkProps}
              />
            </Svg>
            <Text style={[styles.label, { color: fg }]}>{confirmLabel}</Text>
          </View>
        ) : (
          <Text style={[styles.label, { color: fg }]}>{label}</Text>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: hit.primaryHeight,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
  },
  quiet: { minHeight: hit.minTarget },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  label: LABEL,
});
