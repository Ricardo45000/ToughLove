import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { Linking, StyleSheet, View } from 'react-native';
import { clearAgeGate } from '@/auth/ageGate';
import { useAuth } from '@/auth/AuthProvider';
import { deleteAccount } from '@/auth/methods';
import { useConfig } from '@/config/ConfigProvider';
import { useExperience } from '@/experience/ExperienceProvider';
import { formatClock, formatMinutes, formatMoney, nextRenewal, planCharge } from '@/experience/format';
import { targetsFor } from '@/experience/limits';
import { notificationPermission, openNotificationSettings, requestNotificationPermission, type NotificationPermission } from '@/lib/notifications';
import { manageSubscriptionUrl } from '@/lib/stores';
import { AnalyticsSwitch } from '@/ui/AnalyticsSwitch';
import { Button } from '@/ui/Button';
import { Dialog } from '@/ui/Dialog';
import { Screen } from '@/ui/Screen';
import { Stepper } from '@/ui/Stepper';
import { Text } from '@/ui/Text';
import { Surface } from '@/ui/Surface';
import { SwitchRow } from '@/ui/SwitchRow';
import { space } from '@/ui/theme';

export default function SettingsScreen() {
  const { signOut, setAgeGate } = useAuth();
  const { config, refresh, source, variant } = useConfig();
  const { state, setLimitWarning, upgradeToLifetime, resetEverything, simulated, bedtimeNow, setBedtime, setMindfulOpen } = useExperience();
  const bed = state.settings.bedtime;
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmUpgrade, setConfirmUpgrade] = useState(false);
  const appName = (id: string) => config.apps.find((a) => a.id === id)?.displayName ?? id;
  const plan = config.pricing.plans.find((x) => x.id === state.subscription?.planId);
  const upgrade = config.pricing.lifetimeUpgradeForAnnual;
  const trialEnds = state.subscription?.trialEndsAt ? new Date(state.subscription.trialEndsAt) : null;
  const renews = state.subscription && plan ? nextRenewal(state.subscription, plan) : null;
  const dateLabel = (d: Date) => d.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  const [error, setError] = useState<string | null>(null);
  const [restoreNotice, setRestoreNotice] = useState<string | null>(null);
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>('undetermined');
  useEffect(() => {
    void notificationPermission().then(setNotifPermission);
  }, []);
  const onToggleWarning = async (on: boolean) => {
    setLimitWarning(on);
    if (on) setNotifPermission(await requestNotificationPermission());
  };

  const onDelete = async () => {
    setError(null);
    const res = await deleteAccount();
    if (!res.ok) {
      setError(res.message);
      setConfirmDelete(false);
      return;
    }
    await clearAgeGate();
    setAgeGate(null);
  };

  return (
    <Screen>
      <View style={styles.section}>
        <Text variant="heading">Limits</Text>
        <Surface>
          {state.limits
            ? targetsFor(state.limits).map((t) => (
                <Text key={t.key}>
                  {t.appIds.map(appName).join(' + ')}: {formatMinutes(t.limit)} a day
                </Text>
              ))
            : null}
          {state.pendingLimits ? (
            <Text variant="small" muted>
              New limits start tomorrow.
            </Text>
          ) : null}
        </Surface>
        <Button variant="secondary" label="Change limits" onPress={() => router.push('/limits')} />
      </View>

      <View style={styles.section}>
        <Text variant="heading">Plan</Text>
        <Surface>
          <Text>{plan ? plan.label : 'No plan'}</Text>
          {plan && trialEnds && trialEnds > new Date() ? (
            <Text variant="small" muted>
              Free trial until {dateLabel(trialEnds)}, then {planCharge(plan).price} {planCharge(plan).cadence}.
            </Text>
          ) : plan && renews ? (
            <Text variant="small" muted>
              Renews on {dateLabel(renews)} · {planCharge(plan).price}
            </Text>
          ) : plan ? (
            <Text variant="small" muted>
              Paid once. Yours to keep.
            </Text>
          ) : null}
        </Surface>
        {renews ? (
          <>
            <Button variant="secondary" label="Manage or cancel subscription" onPress={() => void Linking.openURL(manageSubscriptionUrl())} />
            {simulated ? (
              <Text variant="small" muted>
                Simulator: the store page opens, but this simulated plan isn’t there.
              </Text>
            ) : null}
          </>
        ) : null}
        <Button
          variant="quiet"
          label="Restore purchases"
          onPress={() => setRestoreNotice(simulated ? 'Simulator: nothing to restore.' : 'No previous purchase found for this account.')}
        />
        {restoreNotice ? (
          <Text variant="small" muted accessibilityLiveRegion="polite">
            {restoreNotice}
          </Text>
        ) : null}
        {state.subscription?.planId === 'annual' && upgrade.enabled ? (
          <Button variant="secondary" label={`Upgrade to Lifetime · ${formatMoney(upgrade.displayPrice)}`} onPress={() => setConfirmUpgrade(true)} />
        ) : null}
      </View>

      <View style={styles.section}>
        <Text variant="heading">Evenings</Text>
        <SwitchRow
          label="Bedtime lock"
          detail={`${listApps(state.limits?.appIds.map(appName) ?? [])} lock from ${formatClock(bed.start)} to ${formatClock(bed.end)}. No extra time then.`}
          value={bed.enabled}
          onChange={(enabled) => {
            if (!bedtimeNow) setBedtime({ enabled });
          }}
        />
        {bedtimeNow ? (
          <Text variant="small" muted>
            It’s bedtime now. You can change this after {formatClock(bed.end)}.
          </Text>
        ) : bed.enabled ? (
          <>
            <Stepper
              label="Starts"
              value={bed.start}
              onChange={(start) => setBedtime({ start })}
              step={15}
              min={0}
              max={1425}
              wrap
              format={formatClock}
              unit=""
              valueText={formatClock}
            />
            <Stepper
              label="Ends"
              value={bed.end}
              onChange={(end) => setBedtime({ end })}
              step={15}
              min={0}
              max={1425}
              wrap
              format={formatClock}
              unit=""
              valueText={formatClock}
            />
            <Text variant="small" muted>
              Changes start from the next bedtime, never the one under way.
            </Text>
          </>
        ) : null}
        {config.limits.mindfulPauseSeconds > 0 ? (
          <SwitchRow
            label="Pause before opening"
            detail={`${config.limits.mindfulPauseSeconds} seconds to breathe before a limited app opens.`}
            value={state.settings.mindfulOpen}
            onChange={setMindfulOpen}
          />
        ) : null}
      </View>

      <View style={styles.section}>
        <Text variant="heading">Notifications</Text>
        <SwitchRow
          label="Heads-up before a limit"
          detail={`One notice ${config.notifications.limitWarning.minutesBefore} minutes before an app locks.`}
          value={state.settings.limitWarning}
          onChange={(on) => void onToggleWarning(on)}
        />
        {state.settings.limitWarning && notifPermission === 'denied' ? (
          <>
            <Text variant="small" muted>
              Notifications are off for ToughLove in your phone’s settings, so the heads-up can’t arrive. Your limit still applies.
            </Text>
            <Button variant="quiet" label="Open phone settings" onPress={openNotificationSettings} />
          </>
        ) : null}
      </View>

      <View style={styles.section}>
        <Text variant="heading">Privacy</Text>
        <AnalyticsSwitch />
      </View>

      <View style={styles.section}>
        <Text variant="heading">About</Text>
        <Button variant="secondary" label="Privacy policy" onPress={() => void Linking.openURL(config.legal.privacyUrl)} />
        <Button variant="secondary" label="Terms" onPress={() => void Linking.openURL(config.legal.termsUrl)} />
        <Button variant="secondary" label="Support" onPress={() => void Linking.openURL(config.legal.supportUrl)} />
      </View>

      <View style={styles.section}>
        <Text variant="heading">Account</Text>
        <Button variant="secondary" label="Sign out" onPress={signOut} />
        <Button variant="quiet" label="Delete account" onPress={() => setConfirmDelete(true)} />
        {error ? <Text muted>{error}</Text> : null}
      </View>

      {__DEV__ ? (
        <View style={styles.section}>
          <Text variant="heading">Developer</Text>
          <Text muted>
            Config: {source} · {variant}
          </Text>
          <Button variant="secondary" label="Refresh remote config" confirmLabel="Refreshed" onPress={async () => (await refresh(), true)} />
          {simulated ? <Button variant="quiet" label="Start over (clear local data)" onPress={resetEverything} /> : null}
        </View>
      ) : null}

      <Dialog
        visible={confirmUpgrade}
        title="Upgrade to Lifetime?"
        body={`${formatMoney(upgrade.displayPrice)}, paid once. Afterwards, cancel your yearly plan in your App Store or Google Play settings: apps can’t cancel subscriptions for you, and it would keep renewing.${simulated ? ' Simulator: no money is charged.' : ''}`}
        onDismiss={() => setConfirmUpgrade(false)}
      >
        <Button
          label={`Pay ${formatMoney(upgrade.displayPrice)}`}
          onPress={() => {
            upgradeToLifetime(upgrade.productId);
            setConfirmUpgrade(false);
          }}
        />
        <Button variant="quiet" label="Not now" onPress={() => setConfirmUpgrade(false)} />
      </Dialog>

      <Dialog
        visible={confirmDelete}
        title="Delete your account?"
        body="This permanently deletes your account, limits, goals and history. If you have a subscription, cancel it in your App Store or Google Play settings first — deleting the account doesn’t stop store billing."
        onDismiss={() => setConfirmDelete(false)}
      >
        <Button label="Keep my account" onPress={() => setConfirmDelete(false)} />
        <Button variant="quiet" label="Delete permanently" onPress={onDelete} />
      </Dialog>
    </Screen>
  );
}

function listApps(names: string[]): string {
  if (names.length === 0) return 'Your apps';
  return names.length === 1 ? names[0]! : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

const styles = StyleSheet.create({
  section: { gap: space.sm, marginBottom: space.md },
});
