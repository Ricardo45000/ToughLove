import { View } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { iconStroke, type } from "./theme";

/**
 * Minimal line icons on a 24-unit grid. Stroke defaults to the weight of the
 * body text next to them (iconStroke), so icons and words look equally heavy.
 */
export type IconName =
  | "check"
  | "circle"
  | "lock"
  | "unlock"
  | "settings"
  | "back"
  | "plus"
  | "minus"
  | "chevron";

export function Icon({
  name,
  size = 24,
  color,
  onColor,
  text = type.body,
}: {
  name: IconName;
  size?: number;
  color: string;
  /** Mark colour on filled icons ('check'). */
  onColor?: string;
  /** The text style this icon sits next to. */
  text?: { fontSize: number; fontWeight?: string };
}) {
  const sw = iconStroke(text, size, 24);
  const common = {
    stroke: color,
    strokeWidth: sw,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    fill: "none",
  };
  return (
    <View
      aria-hidden
      pointerEvents="none"
    >
      <Svg width={size} height={size} viewBox="0 0 24 24">
        {name === "check" ? (
          <>
            <Circle cx={12} cy={12} r={9} fill={color} />
            <Path
              d="M8 12.5 L11 15.5 L16.5 9"
              {...common}
              stroke={onColor ?? "white"}
            />
          </>
        ) : null}
        {name === "circle" ? (
          <Circle cx={12} cy={12} r={9} {...common} />
        ) : null}
        {name === "lock" ? (
          <>
            <Rect x={5} y={11} width={14} height={10} rx={2.5} {...common} />
            <Path d="M8 11 V8 a4 4 0 0 1 8 0 V11" {...common} />
          </>
        ) : null}
        {name === "unlock" ? (
          <>
            <Rect x={5} y={11} width={14} height={10} rx={2.5} {...common} />
            <Path d="M8 11 V8 a4 4 0 0 1 7.5 -2" {...common} />
          </>
        ) : null}
        {name === "settings" ? (
          <>
            <Circle cx={12} cy={12} r={3} {...common} />
            <Path
              d="M12 3 v2 M12 19 v2 M3 12 h2 M19 12 h2 M5.6 5.6 l1.4 1.4 M17 17 l1.4 1.4 M5.6 18.4 l1.4 -1.4 M17 7 l1.4 -1.4"
              {...common}
            />
          </>
        ) : null}
        {name === "back" ? <Path d="M15 5 L8 12 L15 19" {...common} /> : null}
        {name === "chevron" ? <Path d="M9 5 L16 12 L9 19" {...common} /> : null}
        {name === "plus" ? <Path d="M12 5 V19 M5 12 H19" {...common} /> : null}
        {name === "minus" ? <Path d="M5 12 H19" {...common} /> : null}
      </Svg>
    </View>
  );
}
