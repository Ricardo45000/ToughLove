import { useEffect, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { useConfig } from '@/config/ConfigProvider';
import type { Plan } from '@/config/schema';
import { useExperience } from '@/experience/ExperienceProvider';
import { formatMinutes, planCharge, planHeadline } from '@/experience/format';
import { potentialWeeklyReclaim } from '@/experience/insights';
import { dailyAllowance } from '@/experience/limits';
import { track } from '@/lib/analytics';
import { SetupProgress } from '@/experience/SetupProgress';
import { Button } from '@/ui/Button';
import { OptionRow } from '@/ui/OptionRow';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';
import { space } from '@/ui/theme';

/**
 * Plans from config (three at most: Hick's law). The store's localised
 * price replaces these in M7 (RevenueCat); until then purchases are simulated.
 */
export default function Paywall() {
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
    startPlan(plan);
    return true;
  };

  return (
    <Screen
      footer={
        <>
          <Button label={trial ? `Start ${pricing.trialDays}-day free trial` : `Buy ${plan.label}`} confirmLabel="You’re in" onPress={onBuy} />
          <Text variant="small" muted style={styles.center}>
            {trial
              ? `Free for ${pricing.trialDays} days, then ${charge.price} ${charge.cadence}. Cancel any time in your store settings, at least 24 hours before the trial ends.`
              : `${charge.price}, paid once. No subscription.`}
          </Text>
          <Button
            variant="quiet"
            label="Restore purchases"
            onPress={() => setNotice(simulated ? 'Simulator: nothing to restore.' : 'No previous purchase found for this account.')}
          />
          <View style={styles.legal}>
            <Button variant="quiet" label="Terms of Use" onPress={() => void Linking.openURL(config.legal.termsUrl)} />
            <Button variant="quiet" label="Privacy Policy" onPress={() => void Linking.openURL(config.legal.privacyUrl)} />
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
        {trial ? `Try it free for ${pricing.trialDays === 7 ? 'a week' : `${pricing.trialDays} days`}` : 'Choose your plan'}
      </Text>
      <Text muted>
        {weekly > 0 ? `Your limit could give you about ${formatMinutes(weekly)} back each week. ` : ''}
        Your plan includes limits, the lock, and the weekly comparison. Extra time is paid separately, only when you choose it.
      </Text>

      <View style={styles.plans} accessibilityRole="radiogroup">
        {pricing.plans.map((p) => {
          const c = planCharge(p);
          return (
            <OptionRow
              key={p.id}
              // The amount actually billed leads; the monthly equivalent is secondary (App Store 3.1.2).
              label={`${p.label} · ${c.price}`}
              detail={`${p.priceUnit === 'per_month' ? `${planHeadline(p)} equivalent · billed ${c.cadence}` : 'Pay once, keep it'}${p.highlighted ? ' · best value' : ''}`}
              selected={p.id === selected}
              onPress={() => setSelected(p.id)}
            />
          );
        })}
      </View>

      <Text variant="small" muted>
        If the store takes a moment to confirm your payment, ToughLove keeps working in the meantime.
      </Text>
      {simulated ? (
        <Text variant="small" muted>
          Simulator: no money is charged. Real purchases arrive with RevenueCat (Milestone 7).
        </Text>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  plans: { gap: space.sm },
  center: { textAlign: 'center' },
  legal: { flexDirection: 'row', justifyContent: 'center', gap: space.sm },
});
