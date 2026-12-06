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
import { intlLocale, lowerNoun, t, tc } from '@/i18n';
import { useLanguage } from '@/i18n/LanguageProvider';

type Product = { minutes: number; productId: string; displayPrice: { amount: number; currency: string } };

/**
 * The lock screen. On iOS the real one is a ManagedSettings shield whose
 * button posts a notification that opens this screen (2 taps); on Android the
 * Accessibility overlay opens it directly. Not dismissible except by closing
 * back to ToughLove, paying, or the monthly reset.
 */
export default function Blocked() {
  useLanguage();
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
      <Screen footer={<Button variant="secondary" label={t('common.close')} onPress={() => router.back()} />}>
        <Text muted>{t('lock.noLimit')}</Text>
      </Screen>
    );
  }

  const names = target.appIds.map((id) => config.apps.find((a) => a.id === id)?.displayName ?? id);
  const name = appsLabel(names);

  // Bedtime: a different, gentler lock. Nothing to buy and no reset until morning.
  if (bedtimeNow || reason === 'bedtime') {
    const end = formatClock(state.settings.bedtime.end);
    return (
      <Screen footer={<Button variant="secondary" label={t('common.close')} onPress={() => router.back()} />}>
        <View style={styles.hero}>
          <Breathe>
            <Icon name="lock" size={36} color={p.ink} text={type.title} />
          </Breathe>
          <Text variant="title" accessibilityRole="header">
            {t('lock.bedtime')}
          </Text>
          <Text muted>{t('lock.bedtimeBody', { apps: name, end, count: names.length })}</Text>
          <Surface>
            <Text variant="small" muted>
              {t('lock.instead')}
            </Text>
            <Text variant="heading">{t('lock.bedtimeSuggestion')}</Text>
          </Surface>
          {!bedtimeNow ? (
            <Text variant="small" muted>
              {t('lock.bedtimePreview')}
            </Text>
          ) : null}
        </View>
      </Screen>
    );
  }

  const status = statusOf(target);
  const locked = status.state === 'blocked';
  const goals = state.goals.categories
    .map((id) => {
      const label = config.onboarding.goals.categories.find((c) => c.id === id)?.label;
      return label ? lowerNoun(tc(`goal.${id}`, label)) : undefined;
    })
    .filter(Boolean);
  const suggestion = pickSuggestion(
    [
      ...state.goals.categories
        .map((id) => {
          const s = config.onboarding.goals.categories.find((c) => c.id === id)?.suggestion;
          return s ? tc(`goal.${id}.suggestion`, s) : undefined;
        })
        .filter((x): x is string => !!x),
      ...(state.goals.freeText.trim() ? [t('lock.timeFor', { text: state.goals.freeText.trim() })] : []),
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
    <Screen footer={<Button variant="secondary" label={locked ? t('common.close') : t('lock.back')} onPress={() => router.back()} />}>
      <View style={styles.hero}>
        <Breathe>
          <Icon name={locked ? 'lock' : 'unlock'} size={36} color={p.ink} text={type.title} />
        </Breathe>
        <Text variant="title" accessibilityRole="header">
          {locked
            ? t('lock.lockedTitle', { apps: name, count: names.length })
            : status.state === 'unlocked'
              ? t('lock.unlockedTitle', { apps: name, count: names.length })
              : extra > 0
                ? t('lock.extraTitle', { apps: name, time: formatMinutes(extra) })
                : t('lock.leftTitle', { apps: name, time: formatMinutes(status.remaining) })}
        </Text>
        <Text muted>
          {locked
            ? `${status.allowance > target.limit ? t('lock.usedPlus', { limit: formatMinutes(target.limit), extra: formatMinutes(status.allowance - target.limit) }) : t('lock.used', { limit: formatMinutes(target.limit) })} ${t('lock.unlocksIn', { count: names.length, time: formatMinutes(minutesToMidnight) })}`
            : status.state === 'unlocked'
              ? t('lock.resetUsedToday')
              : extra > 0
                ? t('lock.extraLeft', { time: formatMinutes(status.remaining) })
                : t('lock.within')}
        </Text>
        {locked && goals.length ? <Text muted>{t('lock.wanted', { goals: listJoin(goals as string[]) })}</Text> : null}
        {locked && suggestion ? (
          <Surface>
            <Text variant="small" muted>
              {t('lock.instead')}
            </Text>
            <Text variant="heading">{suggestion}</Text>
          </Surface>
        ) : null}
      </View>

      {locked ? (
        <View style={styles.actions}>
          {maxPurchases > 0 && extraPurchasesLeft > 0 && packs.length === 0 ? (
            <Text variant="small" muted style={styles.center}>
              {t('lock.nearlyMidnight', { apps: name, count: names.length, time: formatMinutes(minutesToMidnight) })}
            </Text>
          ) : maxPurchases > 0 && extraPurchasesLeft > 0 ? (
            <>
              <Text variant="small" muted>
                {t('lock.needMore')}
                {boughtToday > 0 ? ` ${t('lock.purchasesLeft', { count: extraPurchasesLeft })}` : ''}
              </Text>
              {packs.map((x) => (
                <Button
                  key={x.productId}
                  variant="secondary"
                  label={`+${formatMinutes(x.minutes)} · ${formatMoney(x.displayPrice)}`}
                  onPress={() => openPurchase(x)}
                />
              ))}
            </>
          ) : maxPurchases > 0 ? (
            <Text variant="small" muted style={styles.center}>
              {t('lock.allExtra', { apps: name, count: names.length })}
            </Text>
          ) : null}
          {policy.maxResets > 0 ? (
            resetsLeft > 0 ? (
              <Button variant="quiet" label={t('lock.useReset', { count: resetsLeft, period: t(`period.${policy.period}`) })} onPress={() => setConfirmReset(true)} />
            ) : (
              <Text variant="small" muted style={styles.center}>
                {t('lock.resetUsed', { date: nextReset.toLocaleDateString(intlLocale(), { day: 'numeric', month: 'long' }) })}
              </Text>
            )
          ) : null}
        </View>
      ) : null}

      <Dialog
        visible={!!buying}
        title={buying ? t('lock.buyTitle', { time: formatMinutes(buying.minutes) }) : ''}
        body={
          buying
            ? [
                boughtToday > 0
                  ? `${t('lock.alreadyBought')}${goals.length ? ` ${t('lock.wanted', { goals: listJoin(goals as string[]) })}` : ''}`
                  : null,
                t('lock.buyBody', { price: formatMoney(buying.displayPrice), apps: name, count: names.length, time: formatMinutes(buying.minutes) }),
                simulated ? t('common.simNoMoney') : null,
              ]
                .filter(Boolean)
                .join(' ')
            : undefined
        }
        onDismiss={closePurchase}
      >
        {/* "Not now" is the easy, primary choice; paying takes the deliberate one. */}
        <Button label={t('common.notNow')} onPress={closePurchase} />
        <Button
          variant="quiet"
          disabled={wait > 0}
          label={!buying ? t('lock.payPlain') : wait > 0 ? t('lock.payIn', { count: wait }) : t('common.pay', { price: formatMoney(buying.displayPrice) })}
          confirmLabel={t('lock.unlockedConfirm')}
          onPress={onBuy}
        />
      </Dialog>

      <Dialog
        visible={confirmReset}
        title={t('lock.resetTitle')}
        body={t('lock.resetBody', { apps: name, count: names.length, n: policy.maxResets, period: t(`period.${policy.period}`) })}
        onDismiss={() => setConfirmReset(false)}
      >
        <Button label={t('lock.keepLocked')} onPress={() => setConfirmReset(false)} />
        <Button
          variant="quiet"
          label={t('lock.useResetShort')}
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
  return t('common.listAnd', { list: items.slice(0, -1).join(', '), last: items[items.length - 1] ?? '' });
}

const styles = StyleSheet.create({
  hero: { gap: space.md, marginTop: space.xl },
  actions: { gap: space.sm, marginTop: space.lg },
  center: { textAlign: 'center' },
});
