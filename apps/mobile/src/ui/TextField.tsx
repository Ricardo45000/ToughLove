import type { Ref } from 'react';
import { StyleSheet, TextInput, View, type TextInputInstance, type TextInputProps } from 'react-native';
import { Text } from './Text';
import { hit, radius, space, type, usePalette } from './theme';

type Props = TextInputProps & { label: string; error?: string | null; ref?: Ref<TextInputInstance> };

/** React 19: `ref` is a regular prop, no forwardRef needed. */
export function TextField({ label, error, style, ref, ...rest }: Props) {
  const p = usePalette();
  return (
    <View style={styles.wrap}>
      <Text variant="small" muted>
        {label}
      </Text>
      <TextInput
        ref={ref}
        placeholderTextColor={p.muted}
        accessibilityLabel={label}
        {...rest}
        style={[styles.input, type.body, { color: p.ink, backgroundColor: p.surface, borderColor: p.line }, style]}
      />
      {error ? (
        <Text variant="small" muted accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.xs },
  input: { minHeight: hit.primaryHeight, borderRadius: radius.md, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: space.md },
});
