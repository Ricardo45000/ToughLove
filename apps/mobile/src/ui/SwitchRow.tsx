import { Platform, StyleSheet, Switch, View } from "react-native";
import { Text } from "./Text";
import { radius, space, usePalette } from "./theme";

/** A labelled on/off setting on a surface. The whole row is one control for screen readers. */
export function SwitchRow({
  label,
  detail,
  value,
  onChange,
}: {
  label: string;
  detail?: string;
  value: boolean;
  onChange: (on: boolean) => void;
}) {
  const p = usePalette();
  return (
    <View
      style={[styles.row, { borderColor: p.line, backgroundColor: p.surface }]}
    >
      <View style={styles.text}>
        <Text>{label}</Text>
        {detail ? (
          <Text variant="small" muted>
            {detail}
          </Text>
        ) : null}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ true: p.accent, false: p.line }}
        thumbColor={p.raised}
        {...(Platform.OS === "web" ? { activeThumbColor: p.raised } : null)}
        accessibilityLabel={label}
        accessibilityHint={detail}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: space.md,
  },
  text: { flex: 1, gap: 2 },
});
