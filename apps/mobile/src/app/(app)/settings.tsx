import Constants from 'expo-constants';
import * as Updates from 'expo-updates';
import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { Linking, StyleSheet, View } from 'react-native';
import { clearAgeGate } from '@/auth/ageGate';
import { useAuth } from '@/auth/AuthProvider';
import { deleteAccount } from '@/auth/methods';
import { useConfig } from '@/config/ConfigProvider';
import { useExperience } from '@/experience/ExperienceProvider';
import { appsLabel } from '@/experience/apps';
import { formatClock, formatMinutes, formatMoney, nextRenewal, planCharge, planLabel } from '@/experience/format';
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
import { intlLocale, t } from '@/i18n';
import { useLanguage } from '@/i18n/LanguageProvider';
import { LanguagePicker } from '@/ui/LanguagePicker';

export default function SettingsScreen() {
  useLanguage();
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
  const dateLabel = (d: Date) => d.toLocaleDateString(intlLocale(), { day: 'numeric', month: 'long', year: 'numeric' });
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

  const [deleting, setDeleting] = useState(false);
  const onDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    setError(null);
    const res = await deleteAccount();
    setDeleting(false);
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
        <Text variant="heading">{t('settings.limits')}</Text>
        <Surface>
          {state.limits
            ? targetsFor(state.limits).map((target) => (
                <Text key={target.key}>
                  {t('settings.limitLine', { apps: appsLabel(target.appIds.map(appName)), time: formatMinutes(target.limit) })}
                </Text>
              ))
            : null}
          {state.pendingLimits ? (
            <Text variant="small" muted>
              {t('today.pendingLimits')}
            </Text>
          ) : null}
        </Surface>
        <Button variant="secondary" label={t('settings.changeLimits')} onPress={() => router.push('/limits')} />
      </View>

      <View style={styles.section}>
        <Text variant="heading">{t('settings.plan')}</Text>
        <Surface>
          <Text>{plan ? planLabel(plan) : t('settings.noPlan')}</Text>
          {plan && trialEnds && trialEnds > new Date() ? (
            <Text variant="small" muted>
              {t('settings.trialUntil', { date: dateLabel(trialEnds), price: planCharge(plan).price, cadence: planCharge(plan).cadence })}
            </Text>
          ) : plan && renews ? (
            <Text variant="small" muted>
              {t('settings.renewsOn', { date: dateLabel(renews), price: planCharge(plan).price })}
            </Text>
          ) : plan ? (
            <Text variant="small" muted>
              {t('settings.paidOnce')}
            </Text>
          ) : null}
        </Surface>
        {renews ? (
          <>
            <Button variant="secondary" label={t('settings.manage')} onPress={() => void Linking.openURL(manageSubscriptionUrl())} />
            {simulated ? (
              <Text variant="small" muted>
                {t('settings.manageSim')}
              </Text>
            ) : null}
          </>
        ) : null}
        <Button
          variant="quiet"
          label={t('common.restore')}
          onPress={() => setRestoreNotice(simulated ? t('common.restoreSim') : t('common.restoreNone'))}
        />
        {restoreNotice ? (
          <Text variant="small" muted accessibilityLiveRegion="polite">
            {restoreNotice}
          </Text>
        ) : null}
        {state.subscription?.planId === 'annual' && upgrade.enabled ? (
          <Button variant="secondary" label={t('settings.upgrade', { price: formatMoney(upgrade.displayPrice) })} onPress={() => setConfirmUpgrade(true)} />
        ) : null}
      </View>

      <View style={styles.section}>
        <Text variant="heading">{t('settings.evenings')}</Text>
        <SwitchRow
          label={t('settings.bedtime')}
          detail={t('settings.bedtimeDetail', { apps: appsLabel(state.limits?.appIds.map(appName) ?? []), start: formatClock(bed.start), end: formatClock(bed.end) })}
          value={bed.enabled}
          onChange={(enabled) => {
            if (!bedtimeNow) setBedtime({ enabled });
          }}
        />
        {bedtimeNow ? (
          <Text variant="small" muted>
            {t('settings.bedtimeNow', { end: formatClock(bed.end) })}
          </Text>
        ) : bed.enabled ? (
          <>
            <Stepper
              label={t('settings.starts')}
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
              label={t('settings.ends')}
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
              {t('settings.bedtimeChanges')}
            </Text>
          </>
        ) : null}
        {config.limits.mindfulPauseSeconds > 0 ? (
          <SwitchRow
            label={t('settings.pause')}
            detail={t('settings.pauseDetail', { count: config.limits.mindfulPauseSeconds })}
            value={state.settings.mindfulOpen}
            onChange={setMindfulOpen}
          />
        ) : null}
      </View>

      <View style={styles.section}>
        <Text variant="heading">{t('settings.notifications')}</Text>
        <SwitchRow
          label={t('settings.headsUp')}
          detail={t('settings.headsUpDetail', { count: config.notifications.limitWarning.minutesBefore })}
          value={state.settings.limitWarning}
          onChange={(on) => void onToggleWarning(on)}
        />
        {state.settings.limitWarning && notifPermission === 'denied' ? (
          <>
            <Text variant="small" muted>
              {t('settings.notifOff')}
            </Text>
            <Button variant="quiet" label={t('settings.openPhoneSettings')} onPress={openNotificationSettings} />
          </>
        ) : null}
      </View>

      <View style={styles.section}>
        <Text variant="heading">{t('settings.privacy')}</Text>
        <LanguagePicker />
        <AnalyticsSwitch />
      </View>

      <View style={styles.section}>
        <Text variant="heading">{t('settings.about')}</Text>
        <Button variant="secondary" label={t('signIn.privacy')} onPress={() => void Linking.openURL(config.legal.privacyUrl)} />
        <Button variant="secondary" label={t('signIn.terms')} onPress={() => void Linking.openURL(config.legal.termsUrl)} />
        <Button variant="secondary" label={t('settings.support')} onPress={() => void Linking.openURL(config.legal.supportUrl)} />
        <Text variant="small" muted>
          {versionLine()}
        </Text>
      </View>

      <View style={styles.section}>
        <Text variant="heading">{t('settings.account')}</Text>
        <Button variant="secondary" label={t('common.signOut')} onPress={signOut} />
        <Button variant="quiet" label={t('settings.delete')} onPress={() => setConfirmDelete(true)} />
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
        title={t('settings.upgradeTitle')}
        body={`${t('settings.upgradeBody', { price: formatMoney(upgrade.displayPrice) })}${simulated ? ` ${t('common.simNoMoney')}` : ''}`}
        onDismiss={() => setConfirmUpgrade(false)}
      >
        <Button
          label={t('common.pay', { price: formatMoney(upgrade.displayPrice) })}
          onPress={() => {
            upgradeToLifetime(upgrade.productId);
            setConfirmUpgrade(false);
          }}
        />
        <Button variant="quiet" label={t('common.notNow')} onPress={() => setConfirmUpgrade(false)} />
      </Dialog>

      <Dialog
        visible={confirmDelete}
        title={t('settings.deleteTitle')}
        body={t('settings.deleteBody')}
        onDismiss={() => setConfirmDelete(false)}
      >
        <Button label={t('settings.keepAccount')} onPress={() => setConfirmDelete(false)} />
        <Button variant="quiet" label={t('settings.deletePermanently')} disabled={deleting} onPress={() => void onDelete()} />
      </Dialog>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: space.sm, marginBottom: space.md },
});

/**
 * "Version 0.1.0 · updated 6 Dec, 07:51": tells testers which over-the-air
 * update they're running (Expo Go keeps the old one until a full restart).
 */
function versionLine(): string {
  const version = Constants.expoConfig?.version ?? '?';
  const manifest = Constants.manifest2 as { createdAt?: string } | null | undefined;
  const created = Updates.createdAt ?? (manifest?.createdAt ? new Date(manifest.createdAt) : null);
  const date = created
    ? created.toLocaleString(intlLocale(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
    : 'dev';
  return t('settings.version', { version, date });
}
