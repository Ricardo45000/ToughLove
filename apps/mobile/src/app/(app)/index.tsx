import { Link, router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useConfig } from '@/config/ConfigProvider';
import type { AppId } from '@/config/schema';
import { useExperience } from '@/experience/ExperienceProvider';
import { formatMinutes } from '@/experience/format';
import { RollingNumber } from '@/ui/RollingNumber';
import { buildCards, lastDays, potentialWeeklyReclaim, type Card } from '@/experience/insights';
import { WeekChart } from '@/experience/WeekChart';
import { dailyAllowance, type Target } from '@/experience/limits';
import { Button } from '@/ui/Button';
import { Icon } from '@/ui/Icon';
import { ProgressBar } from '@/ui/ProgressBar';
import { Screen } from '@/ui/Screen';
import { Surface } from '@/ui/Surface';
import { Text } from '@/ui/Text';
import { hit, space, usePalette } from '@/ui/theme';

/** Today: what's left (limit card), the last 7 days (chart), time reclaimed (tiles). Each number once. */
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

      <Reclaimed cards={cards.filter((c) => c.id !== 'today')} sample={state.sampleData} />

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

  return (
    <Surface>
      <Text variant="small" muted>
        {name}
      </Text>
      {s.state === 'blocked' ? (
        <Text variant="title">Locked until tomorrow</Text>
      ) : s.state === 'unlocked' ? (
        <Text variant="title">Unlocked for today</Text>
      ) : (
        <RollingNumber variant="title" value={s.remaining} format={(n) => `${formatMinutes(n)} left`} />
      )}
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

/**
 * Time reclaimed this week and this month: the one thing the chart can't show
 * (the comparison with life before ToughLove). Side by side, not a carousel.
 */
function Reclaimed({ cards, sample }: { cards: Card[]; sample: boolean }) {
  const p = usePalette();
  return (
    <View style={styles.tilesWrap}>
      <View style={styles.tiles}>
        {cards.map((c) => (
          <Surface key={c.id} style={styles.tile}>
            <Text variant="small" muted>
              {c.title}
            </Text>
            {c.days > 0 ? (
              <>
                {c.reclaimed > 0 ? (
                  <RollingNumber variant="heading" style={{ color: p.calm }} value={c.reclaimed} format={formatMinutes} />
                ) : (
                  <Text variant="heading">Not yet</Text>
                )}
                <Text variant="small" muted>
                  reclaimed in {c.days} {c.days === 1 ? 'day' : 'days'}
                </Text>
              </>
            ) : (
              <>
                <Text variant="heading">Tomorrow</Text>
                <Text variant="small" muted>
                  Counted once your first full day is done.
                </Text>
              </>
            )}
          </Surface>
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
  const { config } = useConfig();
  const { state, addUsage, simulateNextDay, resetEverything, targets, statusOf, bedtimeNow } = useExperience();
  const use = (appId: AppId, minutes: number) => {
    const target = targets.find((t) => t.appIds.includes(appId));
    if (target && (bedtimeNow || statusOf(target).state === 'blocked')) {
      router.push({ pathname: '/blocked', params: { target: target.key } });
      return;
    }
    if (state.settings.mindfulOpen && config.limits.mindfulPauseSeconds > 0) {
      router.push({ pathname: '/pause', params: { app: appId, minutes: String(minutes) } });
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
      {targets[0] ? (
        <Button
          variant="secondary"
          label="Preview bedtime lock"
          onPress={() => router.push({ pathname: '/blocked', params: { target: targets[0]!.key, reason: 'bedtime' } })}
        />
      ) : null}
      <Button variant="quiet" label="Start over" onPress={resetEverything} />
    </Surface>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconButton: { width: hit.minTarget, height: hit.minTarget, alignItems: 'center', justifyContent: 'center', marginRight: -space.sm },
  tilesWrap: { gap: space.sm },
  tiles: { flexDirection: 'row', gap: space.sm },
  tile: { flex: 1 },
  appName: { flex: 1 },
  sim: { marginTop: space.md },
  simRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  simBtn: { minWidth: 88 },
});
