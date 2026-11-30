import { Text as RNText, type TextProps } from 'react-native';
import { type, usePalette } from './theme';

type Variant = keyof typeof type;

export function Text({ variant = 'body', muted, style, ...rest }: TextProps & { variant?: Variant; muted?: boolean }) {
  const p = usePalette();
  return <RNText {...rest} style={[type[variant], { color: muted ? p.muted : p.ink }, style]} maxFontSizeMultiplier={1.6} />;
}
