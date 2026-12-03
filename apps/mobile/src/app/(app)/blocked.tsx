import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useConfig } from '@/config/ConfigProvider';
import { useExperience } from '@/experience/ExperienceProvider';
import { nextPeriodStart, parseDate } from '@/experience/dates';
import { formatMinutes, formatMoney } from '@/experience/format';
import { track } from '@/lib/analytics';
import { Button } from '@/ui/Button';
import { Dialog } from '@/ui/Dialog';
import { Icon } from '@/ui/Icon';
import { Screen } from '@/ui/Screen';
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
  const { target: targetKey } = useLocalSearchParams<{ target: string }>();
  const { config } = useConfig();
  const { targets, statusOf, state, buyExtraTime, applyReset, resetsLeft, today, simulated } = useExperience();
  const [buying, setBuying] = useState<Product | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const target = targets.find((t) => t.key === targetKey) ?? targets[0];

  if (!target) {
    return (
      <Screen footer={<Button label="Close" onPress={() => router.back()} />}>
        <Text muted>No limit set.</Text>
      </Screen>
    );
  }

  const names = target.appIds.map((id) => config.apps.find((a) => a.id === id)?.displayName ?? id);
  const name = names.join(' and ');
  const status = statusOf(target);
  const locked = status.state === 'blocked';
  const goals = state.goals.categories
    .map((id) => config.onboarding.goals.categories.find((c) => c.id === id)?.label.toLowerCase())
    .filter(Boolean);
  const policy = config.limits.resetPolicy;
  const nextReset = parseDate(nextPeriodStart(today, policy.period));

  const onBuy = async () => {
    if (!buying) return false;
    track('purchase_started', { product_id: buying.productId, kind: 'extra_time' });
    await new Promise((r) => setTimeout(r, 400)); // stands in for the store sheet
    buyExtraTime(target.key, buying.minutes, buying.productId);
    setTimeout(() => {
      setBuying(null);
      router.back();
    }, 900);
    return true;
  };

  return (
    <Screen footer={<Button label={locked ? 'Close' : 'Back to ToughLove'} onPress={() => router.back()} />}>
      <View style={styles.hero}>
        <Icon name={locked ? 'lock' : 'unlock'} size={40} color={p.ink} text={type.title} />
        <Text variant="title" accessibilityRole="header">
          {locked
            ? `${name} ${names.length > 1 ? 'are' : 'is'} locked for today`
            : status.state === 'unlocked'
              ? `${name} ${names.length > 1 ? 'are' : 'is'} unlocked for today`
              : `${name}: ${formatMinutes(status.remaining)} left`}
        </Text>
        <Text muted>
          {locked
            ? `You used your ${formatMinutes(target.limit)}${status.allowance > target.limit ? ` plus ${status.allowance - target.limit} min extra` : ''}. It unlocks at midnight.`
            : status.state === 'unlocked'
              ? 'Unlocked for the rest of today with your free reset.'
              : 'You’re within your limit.'}
        </Text>
        {locked && goals.length ? <Text muted>You wanted this time for {listJoin(goals as string[])}.</Text> : null}
      </View>

      {locked ? (
        <View style={styles.actions}>
          <Text variant="small" muted>
            Need a little more?
          </Text>
          {config.pricing.extraTime.map((x) => (
            <Button
              key={x.productId}
              variant="secondary"
              label={`+${x.minutes} min · ${formatMoney(x.displayPrice)}`}
              onPress={() => setBuying(x)}
            />
          ))}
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
            ? `${formatMoney(buying.displayPrice)}, charged once. ${name} unlocks for ${buying.minutes} minutes today.${simulated ? ' Simulator: no money is charged.' : ''}`
            : undefined
        }
        onDismiss={() => setBuying(null)}
      >
        <Button label={buying ? `Pay ${formatMoney(buying.displayPrice)}` : 'Pay'} confirmLabel="Unlocked" onPress={onBuy} />
        <Button variant="quiet" label="Not now" onPress={() => setBuying(null)} />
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

function listJoin(items: string[]): string {
  if (items.length <= 1) return items[0] ?? '';
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

const styles = StyleSheet.create({
  hero: { gap: space.md, marginTop: space.xl },
  actions: { gap: space.sm, marginTop: space.lg },
  center: { textAlign: 'center' },
});
