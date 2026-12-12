import { Link, router } from 'expo-router';
import * as StoreReview from 'expo-store-review';
import { useEffect, useMemo, useState } from 'react';
import { Platform, Pressable, Share, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import { useConfig } from '@/config/ConfigProvider';
import type { AppId } from '@/config/schema';
import { useExperience } from '@/experience/ExperienceProvider';
import { appsLabel } from '@/experience/apps';
import { daysBetween, startOfWeek } from '@/experience/dates';
import { formatMinutes } from '@/experience/format';
import { track } from '@/lib/analytics';
import { keys, readJson, writeJson } from '@/lib/storage';
import { RollingNumber } from '@/ui/RollingNumber';
import { buildCards, lastDays, potentialWeeklyReclaim, type Card } from '@/experience/insights';
import { WeekChart } from '@/experience/WeekChart';
import { dailyAllowance, type Target } from '@/experience/limits';
import { Button } from '@/ui/Button';
import { Icon } from '@/ui/Icon';
import { IconSwap } from '@/ui/IconSwap';
import { MaskReveal } from '@/ui/MaskReveal';
import { ProgressBar } from '@/ui/ProgressBar';
import { Screen } from '@/ui/Screen';
import { Surface } from '@/ui/Surface';
import { Text } from '@/ui/Text';
import { hit, motion, space, type as typeScale, usePalette } from '@/ui/theme';
import { t, tc } from '@/i18n';
import { useLanguage } from '@/i18n/LanguageProvider';

/** Today: what's left (limit card), the last 7 days (chart), time reclaimed (tiles). Each number once. */
export default function Today() {
  useLanguage();
  const p = usePalette();
  const { config } = useConfig();
  const exp = useExperience();
  const { state, targets, statusOf, simulated, today, baseline } = exp;
  const appName = (id: AppId) => config.apps.find((a) => a.id === id)?.displayName ?? id;
  const targetName = (t: Target) => appsLabel(t.appIds.map(appName));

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
  useReviewPrompt(cards);
  const goalLabels = state.goals.categories.map((id) => tc(`goal.${id}`, config.onboarding.goals.categories.find((c) => c.id === id)?.label ?? id));

  return (
    <Screen>
      <View style={styles.header}>
        <Text variant="title" accessibilityRole="header">
          {t('today.title')}
        </Text>
        <Link href="/settings" asChild>
          <Pressable accessibilityRole="button" accessibilityLabel={t('settings.title')} style={styles.iconButton} hitSlop={8}>
            <Icon name="settings" color={p.muted} />
          </Pressable>
        </Link>
      </View>

      {warning ? (
        <Surface raised>
          <Text>
            {t('today.warning', { count: statusOf(warning).remaining, apps: targetName(warning) })}
          </Text>
          <Text variant="small" muted>
            {t('today.warningNote')}
          </Text>
        </Surface>
      ) : null}

      {targets.map((t) => (
        <LimitCard key={t.key} target={t} name={targetName(t)} />
      ))}
      {state.pendingLimits ? (
        <Text variant="small" muted>
          {t('today.pendingLimits')}
        </Text>
      ) : null}

      <WeekChart days={week} baseline={baseline} today={today} appName={appName} />

      <Reclaimed
        cards={cards.filter((c) => c.id !== 'today')}
        sample={state.sampleData}
        apps={appIds.map(appName)}
        appName={appName}
        today={today}
      />

      {goalLabels.length || state.goals.freeText ? (
        <Surface>
          <Text variant="small" muted>
            {t('today.makingTime')}
          </Text>
          <Text variant="heading">{[...goalLabels, state.goals.freeText.trim()].filter(Boolean).join(' · ')}</Text>
          {state.limits ? (
            <Text variant="small" muted>
              {t('today.room', { time: formatMinutes(potentialWeeklyReclaim(baseline, dailyAllowance(state.limits))) })}
            </Text>
          ) : null}
        </Surface>
      ) : null}

      {simulated ? <Simulator appName={appName} /> : null}
    </Screen>
  );
}

function LimitCard({ target, name }: { target: Target; name: string }) {
  const p = usePalette();
  const { statusOf, state } = useExperience();
  const s = statusOf(target);
  const lock = s.state === 'blocked' ? 'lock' : 'unlock';
  const extra = state.today.extra[target.key] ?? 0;

  return (
    <Surface>
      <View style={styles.cardHead}>
        <Text variant="small" muted style={styles.flex}>
          {name}
        </Text>
        {/* Locked ↔ open crossfades with a blur (tip 3); the title says it in words. */}
        <IconSwap id={lock} size={20}>
          <Icon name={lock} size={20} color={p.muted} text={typeScale.small} />
        </IconSwap>
      </View>
      {s.state === 'blocked' ? (
        <Text variant="title">{t('today.locked')}</Text>
      ) : s.state === 'unlocked' ? (
        <Text variant="title">{t('today.unlocked')}</Text>
      ) : (
        <RollingNumber variant="title" value={s.remaining} format={(n) => t('today.left', { time: formatMinutes(n) })} />
      )}
      <ProgressBar step={Math.min(s.used, s.allowance)} total={s.allowance} />
      <Text variant="small" muted>
        {t('today.usedOf', { used: formatMinutes(s.used), allowance: formatMinutes(s.allowance) })}
        {extra ? ` ${t('today.includesExtra', { time: formatMinutes(extra) })}` : ''}
      </Text>
      {s.state === 'blocked' ? (
        <Button variant="secondary" label={t('today.extraTime')} onPress={() => router.push({ pathname: '/blocked', params: { target: target.key } })} />
      ) : null}
    </Surface>
  );
}

/**
 * Time reclaimed this week and this month: the one thing the chart can't show
 * (the comparison with life before ToughLove). Side by side, not a carousel.
 * Tapping a tile grows that same tile into the per-app breakdown (tip 2:
 * expand the same element, no new screen). This week's figure is revealed
 * through a mask once a week, the first time it's seen (tip 5).
 */
function Reclaimed({
  cards,
  sample,
  apps,
  appName,
  today,
}: {
  cards: Card[];
  sample: boolean;
  apps: string[];
  appName: (id: AppId) => string;
  today: string;
}) {
  const p = usePalette();
  const [open, setOpen] = useState<Card['id'] | null>(null);
  const reveal = useWeeklyReveal(cards.find((c) => c.id === 'week'), today, sample);
  const month = cards.find((c) => c.id === 'month');
  const share = async () => {
    if (!month) return;
    const what = apps.length ? appsLabel(apps) : t('today.myPhone');
    // Plain text: no image, no link tracking, no usage beyond this one number.
    const res = await Share.share({ message: t('today.shareText', { time: formatMinutes(month.reclaimed), apps: what }) }).catch(() => null);
    if (res?.action === Share.sharedAction) track('reclaimed_card_shared', { period: 'month' });
  };
  const layout = LinearTransition.duration(motion.calm);
  return (
    <View style={styles.tilesWrap}>
      <View style={styles.tiles}>
        {cards.map((c) => {
          const expanded = open === c.id;
          const canOpen = c.days > 0 && c.perApp.length > 0;
          const label = t(c.id === 'week' ? 'cards.week' : c.id === 'month' ? 'cards.month' : 'today.title');
          return (
            <Animated.View key={c.id} layout={layout} style={[styles.tile, expanded && styles.tileOpen]}>
              <Pressable
                disabled={!canOpen}
                onPress={() => setOpen(expanded ? null : c.id)}
                accessibilityRole={canOpen ? 'button' : undefined}
                accessibilityState={canOpen ? { expanded } : undefined}
                accessibilityHint={canOpen ? t('cards.breakdownHint') : undefined}
              >
                <Surface>
                  <Text variant="small" muted>
                    {label}
                  </Text>
                  {c.days > 0 ? (
                    <>
                      {c.reclaimed > 0 ? (
                        <MaskReveal play={c.id === 'week' && reveal.play} onDone={reveal.done}>
                          <RollingNumber variant="heading" style={{ color: p.calm }} value={c.reclaimed} format={formatMinutes} />
                        </MaskReveal>
                      ) : (
                        <Text variant="heading">{t('cards.notYet')}</Text>
                      )}
                      <Text variant="small" muted>
                        {t('cards.reclaimedIn', { count: c.days })}
                      </Text>
                    </>
                  ) : (
                    <>
                      <Text variant="heading">{t('cards.tomorrow')}</Text>
                      <Text variant="small" muted>
                        {t('cards.firstDay')}
                      </Text>
                    </>
                  )}
                  {expanded ? (
                    <Animated.View entering={FadeIn.duration(motion.calm).delay(motion.quick)} exiting={FadeOut.duration(motion.quick)} style={styles.breakdown}>
                      {[...c.perApp]
                        .sort((a, b) => b.minutes - a.minutes)
                        .map((a) => (
                          <View key={a.appId} style={styles.breakdownRow}>
                            <Text style={styles.flex}>{appName(a.appId)}</Text>
                            <Text muted>{formatMinutes(a.minutes)}</Text>
                          </View>
                        ))}
                      <Text variant="small" muted>
                        {t('cards.usual', { time: formatMinutes(c.baseline) })}
                      </Text>
                    </Animated.View>
                  ) : null}
                </Surface>
              </Pressable>
            </Animated.View>
          );
        })}
      </View>
      {month && month.reclaimed > 0 && !sample ? (
        <Animated.View layout={layout}>
          <Button variant="quiet" label={t('cards.share')} onPress={() => void share()} />
        </Animated.View>
      ) : null}
      {sample ? (
        <Text variant="small" muted>
          {t('cards.sample')}
        </Text>
      ) : null}
    </View>
  );
}

/**
 * Plays the reveal the first time this week's reclaimed time is seen, once per
 * week per device. Not for sample data, and not when nothing was reclaimed.
 */
function useWeeklyReveal(week: Card | undefined, today: string, sample: boolean) {
  const monday = startOfWeek(today);
  const [play, setPlay] = useState(false);
  const eligible = !!week && week.reclaimed > 0 && !sample;
  useEffect(() => {
    if (!eligible) return;
    let live = true;
    void readJson<string>(keys.reclaimedReveal).then((last) => {
      if (live && last !== monday) setPlay(true);
    });
    return () => {
      live = false;
    };
  }, [eligible, monday]);
  const done = () => {
    void writeJson(keys.reclaimedReveal, monday);
  };
  return { play, done };
}

/**
 * Asks the system for a rating once, ever, at a good moment: subscribed, at
 * least 7 days in, time reclaimed this week, and nothing locked right now (so
 * never straight after a lock or a purchase). The OS decides whether to show it.
 */
function useReviewPrompt(cards: Card[]) {
  const { state, today, targets, statusOf, markReviewAsked, simulated } = useExperience();
  const week = cards.find((c) => c.id === 'week');
  const ready =
    !simulated &&
    Platform.OS !== 'web' &&
    !!state.subscription &&
    !state.settings.reviewAskedAt &&
    !!state.startedAt &&
    daysBetween(state.startedAt, today) >= 7 &&
    !!week &&
    week.reclaimed > 0 &&
    !state.today.extraPurchases &&
    targets.every((t) => statusOf(t).state === 'ok');
  useEffect(() => {
    if (!ready) return;
    const id = setTimeout(async () => {
      if (!(await StoreReview.hasAction().catch(() => false))) return;
      markReviewAsked();
      track('review_prompt_shown', {});
      await StoreReview.requestReview().catch(() => undefined);
    }, 2500);
    return () => clearTimeout(id);
  }, [ready, markReviewAsked]);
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
      <Text variant="heading">{t('sim.title')}</Text>
      <Text variant="small" muted>
        {t('sim.body')}
      </Text>
      {(state.limits?.appIds ?? []).map((id) => (
        <View key={id} style={styles.simRow}>
          <Text style={styles.appName}>{appName(id)}</Text>
          <Button variant="secondary" label={`+${formatMinutes(5)}`} onPress={() => use(id, 5)} style={styles.simBtn} />
          <Button variant="secondary" label={`+${formatMinutes(15)}`} onPress={() => use(id, 15)} style={styles.simBtn} />
        </View>
      ))}
      <Button variant="secondary" label={t('sim.tomorrow')} onPress={simulateNextDay} />
      {targets[0] ? (
        <Button
          variant="secondary"
          label={t('sim.bedtime')}
          onPress={() => router.push({ pathname: '/blocked', params: { target: targets[0]!.key, reason: 'bedtime' } })}
        />
      ) : null}
      <Button variant="quiet" label={t('sim.startOver')} onPress={resetEverything} />
    </Surface>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconButton: { width: hit.minTarget, height: hit.minTarget, alignItems: 'center', justifyContent: 'center', marginRight: -space.sm },
  tilesWrap: { gap: space.sm },
  // Side by side; stacked when large text makes them too narrow.
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  tile: { flexGrow: 1, flexBasis: 150 },
  tileOpen: { flexBasis: '100%' },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  flex: { flex: 1 },
  breakdown: { gap: space.xs, marginTop: space.xs },
  breakdownRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  appName: { flex: 1 },
  sim: { marginTop: space.md },
  simRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  simBtn: { minWidth: 88 },
});
