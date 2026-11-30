import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, useReducedMotion, ZoomIn } from 'react-native-reanimated';
import { Text } from './Text';
import { radius, space, usePalette } from './theme';

/**
 * Staged focus: the backdrop dims everything behind the dialog so attention
 * lands on the one decision being asked. Actions are full-width buttons at the
 * bottom of the card (Fitts's law) — no tiny corner ×. In dark mode the card
 * is a lighter surface than the page, since shadows barely register there.
 */
export function Dialog({
  visible,
  title,
  body,
  children,
  onDismiss,
}: {
  visible: boolean;
  title: string;
  body?: string;
  children: ReactNode;
  onDismiss: () => void;
}) {
  const p = usePalette();
  const reduce = useReducedMotion();
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onDismiss} statusBarTranslucent>
      <Animated.View entering={reduce ? undefined : FadeIn.duration(160)} exiting={reduce ? undefined : FadeOut.duration(120)} style={[StyleSheet.absoluteFill, { backgroundColor: p.scrim }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onDismiss} accessibilityLabel="Dismiss" />
      </Animated.View>
      <View style={styles.center} pointerEvents="box-none">
        <Animated.View
          entering={reduce ? undefined : ZoomIn.springify().damping(18).stiffness(220)}
          style={[styles.card, { backgroundColor: p.raised, borderColor: p.line, boxShadow: p.raisedShadow }]}
          accessibilityViewIsModal
        >
          <Text variant="heading" accessibilityRole="header">
            {title}
          </Text>
          {body ? <Text muted>{body}</Text> : null}
          <View style={styles.actions}>{children}</View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', padding: space.lg },
  // radius.dialog = button radius + padding, so the corners are concentric.
  card: { borderRadius: radius.dialog, padding: space.md, gap: space.md, borderWidth: 1 },
  actions: { gap: space.sm, marginTop: space.sm },
});
