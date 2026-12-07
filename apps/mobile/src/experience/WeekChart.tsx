import { useEffect, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import type { AppId } from '@/config/schema';
import { Surface } from '@/ui/Surface';
import { Text } from '@/ui/Text';
import { motion, space, usePalette } from '@/ui/theme';
import { parseDate, type ISODate } from './dates';
import { formatMinutes } from './format';
import type { ChartDay } from './insights';
import { intlLocale, t } from '@/i18n';

const CHART_HEIGHT = 112;

/**
 * Seven days at a glance, against a usual day. Tap a day for its per-app
 * breakdown. Bars use `calm`; no colour means "bad" (quiet UI).
 */
export function WeekChart({
  days,
  baseline,
  today,
  appName,
}: {
  days: ChartDay[];
  baseline: number;
  today: ISODate;
  appName: (id: AppId) => string;
}) {
  const p = usePalette();
  const [selected, setSelected] = useState<ISODate>(today);
  const max = Math.max(baseline, ...days.map((d) => d.total ?? 0), 1) * 1.1;
  const day = days.find((d) => d.date === selected) ?? days[days.length - 1];
  const weekday = (date: ISODate, style: 'narrow' | 'long') => parseDate(date).toLocaleDateString(intlLocale(), { weekday: style });

  return (
    <Surface>
      <Text variant="small" muted>
        {t('chart.title')}
      </Text>

      <View style={[styles.chart, { height: CHART_HEIGHT }]}>
        {/* Usual day, as a hairline across the chart. */}
        <View
          aria-hidden
          pointerEvents="none"
          style={[styles.baseline, { bottom: (baseline / max) * CHART_HEIGHT, borderColor: p.muted }]}
        />
        {days.map((d, i) => {
          const isSelected = d.date === day?.date;
          const h = d.total === null ? 0 : Math.max(3, (d.total / max) * CHART_HEIGHT);
          return (
            <Pressable
              key={d.date}
              style={styles.col}
              onPress={() => {
                if (d.date !== selected && Platform.OS !== 'web') void Haptics.selectionAsync().catch(() => undefined);
                setSelected(d.date);
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`${weekday(d.date, 'long')}${d.date === today ? `, ${t('chart.todayLower')}` : ''}: ${d.total === null ? t('chart.noData') : formatMinutes(d.total)}`}
            >
              <Bar height={h} index={i} color={p.calm} opacity={isSelected ? 1 : 0.4} />
            </Pressable>
          );
        })}
      </View>
      <View style={styles.labels} aria-hidden>
        {days.map((d) => (
          <Text key={d.date} variant="small" muted={d.date !== day?.date} style={styles.label}>
            {weekday(d.date, 'narrow')}
          </Text>
        ))}
      </View>

      {day ? (
        <View style={styles.detail} accessibilityLiveRegion="polite">
          <Text>
            <Text style={styles.strong}>{day.date === today ? t('today.title') : weekday(day.date, 'long')}</Text>
            {day.total === null ? ` · ${t('chart.noDataYet')}` : ` · ${formatMinutes(day.total)}`}
          </Text>
          {day.perApp.map((a) => (
            <View key={a.appId} style={styles.row}>
              <Text muted style={styles.flex}>
                {appName(a.appId)}
              </Text>
              <Text muted>{formatMinutes(a.minutes)}</Text>
            </View>
          ))}
          <Text variant="small" muted>
            {t('chart.line', { time: formatMinutes(baseline) })}
          </Text>
        </View>
      ) : null}
    </Surface>
  );
}

/** Grows up from the baseline once, staggered left to right. Static with Reduce Motion. */
function Bar({ height, index, color, opacity }: { height: number; index: number; color: string; opacity: number }) {
  const reduce = useReducedMotion();
  const grow = useSharedValue(reduce ? 1 : 0);
  useEffect(() => {
    if (reduce) {
      grow.value = 1;
      return;
    }
    grow.value = withDelay(index * 40, withTiming(1, { duration: motion.confirm, easing: Easing.out(Easing.cubic) }));
  }, [reduce, index, grow]);
  const style = useAnimatedStyle(() => ({ height: height * grow.value }));
  return <Animated.View style={[styles.bar, { backgroundColor: color, opacity }, style]} />;
}

const styles = StyleSheet.create({
  chart: { flexDirection: 'row', alignItems: 'flex-end', gap: space.xs, marginTop: space.sm },
  col: { flex: 1, height: '100%', justifyContent: 'flex-end' },
  bar: { borderRadius: 4, width: '100%' },
  baseline: { position: 'absolute', left: 0, right: 0, borderTopWidth: 1, borderStyle: 'dashed', opacity: 0.6 },
  labels: { flexDirection: 'row', gap: space.xs },
  label: { flex: 1, textAlign: 'center' },
  detail: { gap: 2, marginTop: space.sm },
  row: { flexDirection: 'row' },
  flex: { flex: 1 },
  strong: { fontWeight: '600' },
});
