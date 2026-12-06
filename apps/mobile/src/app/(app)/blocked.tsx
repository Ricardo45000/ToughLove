import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useConfig } from '@/config/ConfigProvider';
import { useExperience } from '@/experience/ExperienceProvider';
import { appsLabel } from '@/experience/apps';
import { nextPeriodStart, parseDate } from '@/experience/dates';
import { formatClock, formatMinutes, formatMoney, pickSuggestion } from '@/experience/format';
import { track } from '@/lib/analytics';
import { Breathe } from '@/ui/Breathe';
import { Button } from '@/ui/Button';
import { Dialog } from '@/ui/Dialog';
import { Icon } from '@/ui/Icon';
import { Screen } from '@/ui/Screen';
import { Surface } from '@/ui/Surface';
import { Text } from '@/ui/Text';
import { space, type, usePalette } from '@/ui/theme';

type Product = { minutes: number; productId: string; displayPrice: { amount: number; currency: string } };

/**
 * The lock screen. On iOS the real one is a ManagedSettings shield whose
 * button posts a notification that opens this screen (2 taps); on Android the
 * Accessibility overlay opens it directly. Not dismissible except by closing
 * back to ToughLove, paying, or the monthly reset.
 */
export default function Blocked() {
  const p = usePalette();
  const { target: targetKey, reason } = useLocalSearchParams<{ target: string; reason?: 'bedtime' }>();
  const { config } = useConfig();
  const { targets, statusOf, state, buyExtraTime, applyReset, resetsLeft, today, simulated, extraPurchasesLeft, bedtimeNow } = useExperience();
  const [buying, setBuying] = useState<Product | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  // Extra time ends at midnight: only offer packs that fit before then, so nobody pays for minutes they can't use.
  // Refreshed once a minute: a quiet clock, not a ticking countdown.
  const [minutesToMidnight, setMinutesToMidnight] = useState(untilMidnight);
  useEffect(() => {
    const id = setInterval(() => setMinutesToMidnight(untilMidnight()), 60_000);
    return () => clearInterval(id);
  }, []);
  // Seconds left on the pause before a repeat purchase can be paid.
  const [wait, setWait] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const stopTimer = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  };
  useEffect(() => stopTimer, []);
  // One soft tap when the lock appears: felt, not alarming.
  useEffect(() => {
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft).catch(() => undefined);
  }, []);
  const target = targets.find((t) => t.key === targetKey) ?? targets[0];

  if (!target) {
    return (
      <Screen footer={<Button variant="secondary" label="Close" onPress={() => router.back()} />}>
        <Text muted>No limit set.</Text>
      </Screen>
    );
  }

  const names = target.appIds.map((id) => config.apps.find((a) => a.id === id)?.displayName ?? id);
  const name = appsLabel(names);

  // Bedtime: a different, gentler lock. Nothing to buy and no reset until morning.
  if (bedtimeNow || reason === 'bedtime') {
    const end = formatClock(state.settings.bedtime.end);
    return (
      <Screen footer={<Button variant="secondary" label="Close" onPress={() => router.back()} />}>
        <View style={styles.hero}>
          <Breathe>
            <Icon name="lock" size={36} color={p.ink} text={type.title} />
          </Breathe>
          <Text variant="title" accessibilityRole="header">
            Bedtime
          </Text>
          <Text muted>
            {name} {names.length > 1 ? 'rest' : 'rests'} until {end}. No extra time tonight, so there’s nothing to decide.
          </Text>
          <Surface>
            <Text variant="small" muted>
              Instead, right now
            </Text>
            <Text variant="heading">Put the phone down and breathe with the circle.</Text>
          </Surface>
          {!bedtimeNow ? (
            <Text variant="small" muted>
              Preview: this is what the bedtime lock looks like.
            </Text>
          ) : null}
        </View>
      </Screen>
    );
  }

  const status = statusOf(target);
  const locked = status.state === 'blocked';
  const goals = state.goals.categories
    .map((id) => config.onboarding.goals.categories.find((c) => c.id === id)?.label.toLowerCase())
    .filter(Boolean);
  const suggestion = pickSuggestion(
    [
      ...state.goals.categories
        .map((id) => config.onboarding.goals.categories.find((c) => c.id === id)?.suggestion)
        .filter((x): x is string => !!x),
      ...(state.goals.freeText.trim() ? [`Time for: ${state.goals.freeText.trim()}`] : []),
    ],
    today,
  );
  const policy = config.limits.resetPolicy;
  const nextReset = parseDate(nextPeriodStart(today, policy.period));
  const extra = state.today.extra[target.key] ?? 0;
  const maxPurchases = config.pricing.maxExtraTimePurchasesPerDay;
  const boughtToday = state.today.extraPurchases ?? 0;
  const pauseSeconds = 5;
  const packs = config.pricing.extraTime.filter((x) => x.minutes <= minutesToMidnight);

  const openPurchase = (x: Product) => {
    setBuying(x);
    stopTimer();
    // Tough love: from the second purchase of the day, a short pause first.
    if (boughtToday === 0) return setWait(0);
    setWait(pauseSeconds);
    timer.current = setInterval(() => {
      setWait((w) => {
        if (w <= 1) stopTimer();
        return Math.max(0, w - 1);
      });
    }, 1000);
  };
  const closePurchase = () => {
    stopTimer();
    setWait(0);
    setBuying(null);
  };

  const onBuy = async () => {
    if (!buying) return false;
    track('purchase_started', { product_id: buying.productId, kind: 'extra_time' });
    await new Promise((r) => setTimeout(r, 400)); // stands in for the store sheet
    if (!buyExtraTime(target.key, buying.minutes, buying.productId)) {
      closePurchase();
      return false;
    }
    setTimeout(() => {
      closePurchase();
      router.back();
    }, 900);
    return true;
  };

  return (
    // The lock screen uses no accent colour: nothing here should feel like an alarm or a sale.
    <Screen footer={<Button variant="secondary" label={locked ? 'Close' : 'Back to ToughLove'} onPress={() => router.back()} />}>
      <View style={styles.hero}>
        <Breathe>
          <Icon name={locked ? 'lock' : 'unlock'} size={36} color={p.ink} text={type.title} />
        </Breathe>
        <Text variant="title" accessibilityRole="header">
          {locked
            ? `${name} ${names.length > 1 ? 'are' : 'is'} locked for today`
            : status.state === 'unlocked'
              ? `${name} ${names.length > 1 ? 'are' : 'is'} unlocked for today`
              : extra > 0
                ? `${name} unlocked: +${extra} min`
                : `${name}: ${formatMinutes(status.remaining)} left`}
        </Text>
        <Text muted>
          {locked
            ? `You used your ${formatMinutes(target.limit)}${status.allowance > target.limit ? ` plus ${status.allowance - target.limit} min extra` : ''}. ${names.length > 1 ? 'They unlock' : 'It unlocks'} at midnight, in ${formatMinutes(minutesToMidnight)}.`
            : status.state === 'unlocked'
              ? 'Unlocked for the rest of today with your free reset.'
              : extra > 0
                ? `${formatMinutes(status.remaining)} left today. It locks again when that runs out.`
                : 'You’re within your limit.'}
        </Text>
        {locked && goals.length ? <Text muted>You wanted this time for {listJoin(goals as string[])}.</Text> : null}
        {locked && suggestion ? (
          <Surface>
            <Text variant="small" muted>
              Instead, right now
            </Text>
            <Text variant="heading">{suggestion}</Text>
          </Surface>
        ) : null}
      </View>

      {locked ? (
        <View style={styles.actions}>
          {maxPurchases > 0 && extraPurchasesLeft > 0 && packs.length === 0 ? (
            <Text variant="small" muted style={styles.center}>
              It’s nearly midnight: {name} {names.length > 1 ? 'unlock' : 'unlocks'} in {minutesToMidnight} min.
            </Text>
          ) : maxPurchases > 0 && extraPurchasesLeft > 0 ? (
            <>
              <Text variant="small" muted>
                Need a little more?{boughtToday > 0 ? ` ${extraPurchasesLeft} more ${extraPurchasesLeft === 1 ? 'purchase' : 'purchases'} possible today.` : ''}
              </Text>
              {packs.map((x) => (
                <Button
                  key={x.productId}
                  variant="secondary"
                  label={`+${x.minutes} min · ${formatMoney(x.displayPrice)}`}
                  onPress={() => openPurchase(x)}
                />
              ))}
            </>
          ) : maxPurchases > 0 ? (
            <Text variant="small" muted style={styles.center}>
              That’s all the extra time for today. {name} {names.length > 1 ? 'unlock' : 'unlocks'} at midnight.
            </Text>
          ) : null}
          {policy.maxResets > 0 ? (
            resetsLeft > 0 ? (
              <Button variant="quiet" label={`Use my free reset (${resetsLeft} left this ${policy.period})`} onPress={() => setConfirmReset(true)} />
            ) : (
              <Text variant="small" muted style={styles.center}>
                Free reset used. Next one on {nextReset.toLocaleDateString(undefined, { day: 'numeric', month: 'long' })}.
              </Text>
            )
          ) : null}
        </View>
      ) : null}

      <Dialog
        visible={!!buying}
        title={buying ? `Buy ${buying.minutes} more minutes?` : ''}
        body={
          buying
            ? [
                boughtToday > 0
                  ? `You already bought extra time today.${goals.length ? ` You wanted this time for ${listJoin(goals as string[])}.` : ''}`
                  : null,
                `${formatMoney(buying.displayPrice)}, charged once. ${name} ${names.length > 1 ? 'unlock' : 'unlocks'} for ${buying.minutes} minutes today.`,
                simulated ? 'Simulator: no money is charged.' : null,
              ]
                .filter(Boolean)
                .join(' ')
            : undefined
        }
        onDismiss={closePurchase}
      >
        {/* "Not now" is the easy, primary choice; paying takes the deliberate one. */}
        <Button label="Not now" onPress={closePurchase} />
        <Button
          variant="quiet"
          disabled={wait > 0}
          label={!buying ? 'Pay' : wait > 0 ? `Pay in ${wait} s` : `Pay ${formatMoney(buying.displayPrice)}`}
          confirmLabel="Unlocked"
          onPress={onBuy}
        />
      </Dialog>

      <Dialog
        visible={confirmReset}
        title="Use your free reset?"
        body={`${name} stay${names.length > 1 ? '' : 's'} unlocked for the rest of today. You get ${policy.maxResets === 1 ? 'one' : policy.maxResets} per ${policy.period}.`}
        onDismiss={() => setConfirmReset(false)}
      >
        <Button label="Keep it locked" onPress={() => setConfirmReset(false)} />
        <Button
          variant="quiet"
          label="Use reset"
          onPress={() => {
            applyReset(target.key);
            setConfirmReset(false);
            // Let the dialog close before leaving the screen.
            setTimeout(() => router.back(), 250);
          }}
        />
      </Dialog>
    </Screen>
  );
}

function untilMidnight(): number {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  return Math.max(0, Math.ceil((midnight.getTime() - now.getTime()) / 60_000));
}

function listJoin(items: string[]): string {
  if (items.length <= 1) return items[0] ?? '';
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

const styles = StyleSheet.create({
  hero: { gap: space.md, marginTop: space.xl },
  actions: { gap: space.sm, marginTop: space.lg },
  center: { textAlign: 'center' },
});
