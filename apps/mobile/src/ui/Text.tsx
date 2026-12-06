import { Text as RNText, type TextProps } from 'react-native';
import { type, usePalette } from './theme';

type Variant = keyof typeof type;

/**
 * Dynamic Type: body text can grow to the largest accessibility sizes; the
 * display face is already large, so headings stop a little earlier.
 */
const maxScale: Record<Variant, number> = { title: 1.5, heading: 1.8, body: 2.2, small: 2.2 };

export function Text({ variant = 'body', muted, style, ...rest }: TextProps & { variant?: Variant; muted?: boolean }) {
  const p = usePalette();
  return <RNText {...rest} style={[type[variant], { color: muted ? p.muted : p.ink }, style]} maxFontSizeMultiplier={maxScale[variant]} />;
}
