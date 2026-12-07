import { useEffect, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { useConfig } from '@/config/ConfigProvider';
import type { Plan } from '@/config/schema';
import { useExperience } from '@/experience/ExperienceProvider';
import { formatMinutes, planCharge, planLabel, planHeadline } from '@/experience/format';
import { potentialWeeklyReclaim } from '@/experience/insights';
import { dailyAllowance } from '@/experience/limits';
import { track } from '@/lib/analytics';
import { requestNotificationPermission, scheduleTrialReminder } from '@/lib/notifications';
import { SetupProgress } from '@/experience/SetupProgress';
import { Button } from '@/ui/Button';
import { OptionRow } from '@/ui/OptionRow';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';
import { space } from '@/ui/theme';
import { t } from '@/i18n';
import { useLanguage } from '@/i18n/LanguageProvider';

/**
 * Plans from config (three at most: Hick's law). The store's localised
 * price replaces these in M7 (RevenueCat); until then purchases are simulated.
 */
export default function Paywall() {
  useLanguage();
  const { config } = useConfig();
  const { state, startPlan, baseline, simulated } = useExperience();
  const pricing = config.pricing;
  const [notice, setNotice] = useState<string | null>(null);
  const [selected, setSelected] = useState<Plan['id']>(pricing.plans.find((p) => p.highlighted)?.id ?? pricing.plans[0]!.id);
  const plan = pricing.plans.find((p) => p.id === selected) ?? pricing.plans[0]!;
  const charge = planCharge(plan);
  const trial = plan.hasTrial && pricing.trialDays > 0;
  const weekly = state.limits ? potentialWeeklyReclaim(baseline, dailyAllowance(state.limits)) : 0;

  useEffect(() => track('paywall_viewed', { source: 'onboarding' }), []);

  const onBuy = async () => {
    track('purchase_started', { product_id: plan.revenueCatPackageId, kind: plan.id === 'lifetime' ? 'lifetime' : 'subscription' });
    await new Promise((r) => setTimeout(r, 500)); // stands in for the store sheet
    const trialEndsAt = startPlan(plan);
    if (trialEndsAt) {
      // Asked here, in context: the reminder is the reason.
      void requestNotificationPermission().then(() => scheduleTrialReminder(trialEndsAt, `${charge.price} ${charge.cadence}`));
    }
    return true;
  };

  return (
    <Screen
      footer={
        <>
          {/* The amount billed is the most prominent price on the screen (App Store 3.1.2). */}
          <Text variant="heading" style={styles.center}>
            {trial ? t('paywall.billedTrial', { price: charge.price, cadence: charge.cadence, count: pricing.trialDays }) : t('paywall.billedOnce', { price: charge.price })}
          </Text>
          <Button label={trial ? t('paywall.startTrial') : t('paywall.buy', { plan: planLabel(plan) })} confirmLabel={t('paywall.youreIn')} onPress={onBuy} />
          <Text variant="small" muted style={styles.center}>
            {trial
              ? t('paywall.renews')
              : t('paywall.noSub')}
          </Text>
          <Button
            variant="quiet"
            label={t('common.restore')}
            onPress={() => setNotice(simulated ? t('common.restoreSim') : t('common.restoreNone'))}
          />
          <View style={styles.legal}>
            <Button variant="quiet" label={t('common.termsOfUse')} onPress={() => void Linking.openURL(config.legal.termsUrl)} />
            <Button variant="quiet" label={t('signIn.privacy')} onPress={() => void Linking.openURL(config.legal.privacyUrl)} />
          </View>
          {notice ? (
            <Text variant="small" muted style={styles.center} accessibilityLiveRegion="polite">
              {notice}
            </Text>
          ) : null}
        </>
      }
    >
      <SetupProgress step="paywall" />
      <Text variant="title" accessibilityRole="header">
        {t('paywall.title')}
      </Text>
      <Text muted>
        {weekly > 0 ? `${t('paywall.couldGive', { time: formatMinutes(weekly) })} ` : ''}
        {t('paywall.includes')}
      </Text>

      <View style={styles.plans} accessibilityRole="radiogroup">
        {pricing.plans.map((p) => {
          const c = planCharge(p);
          return (
            <OptionRow
              key={p.id}
              // The amount actually billed leads; the monthly equivalent is secondary (App Store 3.1.2).
              label={`${planLabel(p)} · ${c.price}`}
              detail={`${p.priceUnit === 'per_month' ? t('paywall.equivalent', { price: planHeadline(p), cadence: c.cadence }) : t('paywall.payOnce')}${p.highlighted ? ` · ${t('paywall.bestValue')}` : ''}`}
              selected={p.id === selected}
              onPress={() => setSelected(p.id)}
            />
          );
        })}
      </View>

      <Text variant="small" muted>
        {t('paywall.pending')}
      </Text>
      {simulated ? (
        <Text variant="small" muted>
          {t('paywall.simulator')}
        </Text>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  plans: { gap: space.sm },
  center: { textAlign: 'center' },
  legal: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: space.md },
});
