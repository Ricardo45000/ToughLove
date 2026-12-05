import { Link, router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useConfig } from '@/config/ConfigProvider';
import type { AppId } from '@/config/schema';
import { useExperience } from '@/experience/ExperienceProvider';
import { formatMinutes } from '@/experience/format';
import { buildCards, lastDays, potentialWeeklyReclaim, type Card } from '@/experience/insights';
import { WeekChart } from '@/experience/WeekChart';
import { dailyAllowance, type Target } from '@/experience/limits';
import { Button } from '@/ui/Button';
import { EdgeFade } from '@/ui/EdgeFade';
import { Icon } from '@/ui/Icon';
import { ProgressBar } from '@/ui/ProgressBar';
import { Screen } from '@/ui/Screen';
import { Surface } from '@/ui/Surface';
import { Text } from '@/ui/Text';
import { hit, space, usePalette } from '@/ui/theme';

/** Today: where you stand against your limit, then the cards. Quiet by design. */
export default function Today() {
  const p = usePalette();
  const { config } = useConfig();
  const exp = useExperience();
  const { state, targets, statusOf, simulated, today, baseline } = exp;
  const appName = (id: AppId) => config.apps.find((a) => a.id === id)?.displayName ?? id;
  const targetName = (t: Target) => t.appIds.map(appName).join(' + ');

  const appIds = state.limits?.appIds ?? [];
  const cards = useMemo(
    () => buildCards(exp.usageOn, today, state.startedAt ?? today, appIds, baseline),
    // usageOn reads state.today/history, which `state` covers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state, today, baseline],
  );
  const week = useMemo(
    () => lastDays(exp.usageOn, today, appIds),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state, today],
  );
  const warning = targets.find((t) => statusOf(t).state === 'warning');
  const goalLabels = state.goals.categories.map((id) => config.onboarding.goals.categories.find((c) => c.id === id)?.label ?? id);

  return (
    <Screen>
      <View style={styles.header}>
        <Text variant="title" accessibilityRole="header">
          Today
        </Text>
        <Link href="/settings" asChild>
          <Pressable accessibilityRole="button" accessibilityLabel="Settings" style={styles.iconButton} hitSlop={8}>
            <Icon name="settings" color={p.muted} />
          </Pressable>
        </Link>
      </View>

      {warning ? (
        <Surface raised>
          <Text>
            {statusOf(warning).remaining} minutes left on {targetName(warning)}.
          </Text>
          <Text variant="small" muted>
            Your one heads-up today, also sent as a notification if you allowed them.
          </Text>
        </Surface>
      ) : null}

      {targets.map((t) => (
        <LimitCard key={t.key} target={t} name={targetName(t)} />
      ))}
      {state.pendingLimits ? (
        <Text variant="small" muted>
          Your new limits start tomorrow.
        </Text>
      ) : null}

      <WeekChart days={week} baseline={baseline} today={today} appName={appName} />

      <Cards cards={cards} appName={appName} sample={state.sampleData} />

      {goalLabels.length || state.goals.freeText ? (
        <Surface>
          <Text variant="small" muted>
            Making time for
          </Text>
          <Text variant="heading">{[...goalLabels, state.goals.freeText.trim()].filter(Boolean).join(' · ')}</Text>
          {state.limits ? (
            <Text variant="small" muted>
              Your limit leaves room for about {formatMinutes(potentialWeeklyReclaim(baseline, dailyAllowance(state.limits)))} a week.
            </Text>
          ) : null}
        </Surface>
      ) : null}

      {simulated ? <Simulator appName={appName} /> : null}
    </Screen>
  );
}

function LimitCard({ target, name }: { target: Target; name: string }) {
  const { statusOf, state } = useExperience();
  const s = statusOf(target);
  const extra = state.today.extra[target.key] ?? 0;
  const headline =
    s.state === 'blocked' ? 'Locked until tomorrow' : s.state === 'unlocked' ? 'Unlocked for today' : `${formatMinutes(s.remaining)} left`;

  return (
    <Surface>
      <Text variant="small" muted>
        {name}
      </Text>
      <Text variant="title">{headline}</Text>
      <ProgressBar step={Math.min(s.used, s.allowance)} total={s.allowance} />
      <Text variant="small" muted>
        {formatMinutes(s.used)} of {formatMinutes(s.allowance)}
        {extra ? ` (includes ${extra} min extra)` : ''}
      </Text>
      {s.state === 'blocked' ? (
        <Button variant="secondary" label="Extra time" onPress={() => router.push({ pathname: '/blocked', params: { target: target.key } })} />
      ) : null}
    </Surface>
  );
}

function Cards({ cards, appName, sample }: { cards: Card[]; appName: (id: AppId) => string; sample: boolean }) {
  const p = usePalette();
  const { width } = useWindowDimensions();
  const cardWidth = Math.min(width - space.lg * 2 - space.xl, 360);
  const [index, setIndex] = useState(0);

  return (
    <View style={styles.cardsWrap}>
      {/* Edge fade: cards dissolve at the sides instead of being hard-clipped. */}
      <EdgeFade style={{ marginHorizontal: -space.lg }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          snapToInterval={cardWidth + space.sm}
          contentContainerStyle={{ paddingHorizontal: space.lg, gap: space.sm }}
          onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / (cardWidth + space.sm)))}
          accessibilityLabel="Screen time summary"
        >
          {cards.map((c) => (
            <Surface key={c.id} style={{ width: cardWidth }}>
              <Text variant="small" muted>
                {c.title}
              </Text>
              <Text variant="title">{formatMinutes(c.total)}</Text>
              {c.perApp.map((a) => (
                <View key={a.appId} style={styles.appRow}>
                  <Text style={styles.appName}>{appName(a.appId)}</Text>
                  <Text muted>{formatMinutes(a.minutes)}</Text>
                </View>
              ))}
              <View style={[styles.divider, { backgroundColor: p.line }]} />
              {c.id === 'today' || c.days === 0 ? (
                <Text variant="small" muted>
                  A usual day: {formatMinutes(c.baseline)}
                </Text>
              ) : (
                <>
                  <Text>
                    {c.reclaimed > 0 ? (
                      <>
                        <Text style={[styles.strong, { color: p.calm }]}>{formatMinutes(c.reclaimed)}</Text> reclaimed
                      </>
                    ) : (
                      'No time reclaimed yet'
                    )}
                  </Text>
                  <Text variant="small" muted>
                    vs. {formatMinutes(c.baseline)} over {c.days} usual {c.days === 1 ? 'day' : 'days'}
                  </Text>
                </>
              )}
            </Surface>
          ))}
        </ScrollView>
      </EdgeFade>
      <View style={styles.dots} aria-hidden>
        {cards.map((c, i) => (
          <View key={c.id} style={[styles.dot, { backgroundColor: i === index ? p.muted : p.line }]} />
        ))}
      </View>
      {sample ? (
        <Text variant="small" muted>
          Sample history (simulator).
        </Text>
      ) : null}
    </View>
  );
}

/** Stands in for real Instagram/TikTok use until the native modules (M2/M3). */
function Simulator({ appName }: { appName: (id: AppId) => string }) {
  const { state, addUsage, simulateNextDay, resetEverything, targets, statusOf } = useExperience();
  const use = (appId: AppId, minutes: number) => {
    const target = targets.find((t) => t.appIds.includes(appId));
    if (target && statusOf(target).state === 'blocked') {
      router.push({ pathname: '/blocked', params: { target: target.key } });
      return;
    }
    const res = addUsage(appId, minutes);
    if (res.blocked) router.push({ pathname: '/blocked', params: { target: res.blocked.key } });
  };

  return (
    <Surface style={styles.sim}>
      <Text variant="heading">Simulator</Text>
      <Text variant="small" muted>
        Pretend to use an app. The lock screen appears when you hit your limit, as it will on your phone.
      </Text>
      {(state.limits?.appIds ?? []).map((id) => (
        <View key={id} style={styles.simRow}>
          <Text style={styles.appName}>{appName(id)}</Text>
          <Button variant="secondary" label="+5 min" onPress={() => use(id, 5)} style={styles.simBtn} />
          <Button variant="secondary" label="+15 min" onPress={() => use(id, 15)} style={styles.simBtn} />
        </View>
      ))}
      <Button variant="secondary" label="Jump to tomorrow" onPress={simulateNextDay} />
      <Button variant="quiet" label="Start over" onPress={resetEverything} />
    </Surface>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconButton: { width: hit.minTarget, height: hit.minTarget, alignItems: 'center', justifyContent: 'center', marginRight: -space.sm },
  cardsWrap: { gap: space.sm },
  appRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  appName: { flex: 1 },
  strong: { fontWeight: '600' },
  divider: { height: 1, marginVertical: space.xs },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  sim: { marginTop: space.md },
  simRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  simBtn: { minWidth: 88 },
});
