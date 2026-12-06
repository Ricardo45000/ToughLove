import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useConfig } from '@/config/ConfigProvider';
import { notificationPermission } from '@/lib/notifications';
import { SetupProgress } from './SetupProgress';
import type { AppId } from '@/config/schema';
import { Button } from '@/ui/Button';
import { OptionRow } from '@/ui/OptionRow';
import { Screen } from '@/ui/Screen';
import { Segmented } from '@/ui/Segmented';
import { Stepper } from '@/ui/Stepper';
import { Text } from '@/ui/Text';
import { space } from '@/ui/theme';
import { appsLabel } from './apps';
import { useExperience } from './ExperienceProvider';
import type { LimitSettings } from './limits';

const periodWord = { day: 'day', week: 'week', month: 'month' } as const;

/** Choose apps, shared vs per-app, and minutes per day. Used in onboarding and Settings. */
export function LimitEditor({ editing, onSaved }: { editing: boolean; onSaved: (appliesFrom: 'now' | 'tomorrow') => void }) {
  const { config } = useConfig();
  // Only mention the notification prompt if the phone will actually show one.
  const [askNotifications, setAskNotifications] = useState(false);
  useEffect(() => {
    if (!editing) void notificationPermission().then((s) => setAskNotifications(s === 'undetermined'));
  }, [editing]);
  const { state, saveLimits, simulated } = useExperience();
  const apps = config.apps.filter((a) => a.enabled);
  const l = config.limits;
  const start = state.pendingLimits?.settings ?? state.limits;
  const preselected = apps.filter((a) => a.preselected).map((a) => a.id);
  const [settings, setSettings] = useState<LimitSettings>(
    start ?? {
      mode: l.defaultMode,
      appIds: preselected.length ? preselected : apps.slice(0, 1).map((a) => a.id),
      groupMinutes: l.defaultDailyLimitMinutes,
      perApp: Object.fromEntries(apps.map((a) => [a.id, l.defaultDailyLimitMinutes])),
    },
  );
  // Hick's law: the usual picks first; the rest one tap away.
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? apps : apps.filter((a) => a.preselected || settings.appIds.includes(a.id));
  const hidden = apps.length - shown.length;
  const [note, setNote] = useState<string | null>(null);

  const name = (id: AppId) => apps.find((a) => a.id === id)?.displayName ?? id;
  const toggleApp = (id: AppId) =>
    setSettings((s) => ({ ...s, appIds: s.appIds.includes(id) ? s.appIds.filter((x) => x !== id) : [...s.appIds, id] }));
  const mode = settings.appIds.length > 1 ? settings.mode : 'group';
  const reset = l.resetPolicy;

  const onSave = () => {
    const { appliesFrom } = saveLimits({ ...settings, mode });
    if (appliesFrom === 'tomorrow') setNote('Saved. A higher limit starts tomorrow, so today’s stays as it was.');
    onSaved(appliesFrom);
    return true;
  };

  return (
    <Screen footer={<Button label={editing ? 'Save limits' : 'Set my limit'} confirmLabel="Saved" onPress={onSave} disabled={settings.appIds.length === 0} />}>
      {!editing ? (
        <>
          <SetupProgress step="limits" />
          <Text variant="title" accessibilityRole="header">
            Your daily limit
          </Text>
          <Text muted>Pick a number you’d be glad to stick to. You can make it stricter any time.</Text>
        </>
      ) : null}

      <View style={styles.group}>
        <Text variant="small" muted>
          Apps
        </Text>
        {shown.map((a) => (
          <OptionRow key={a.id} multi label={a.displayName} selected={settings.appIds.includes(a.id)} onPress={() => toggleApp(a.id)} />
        ))}
        {hidden > 0 ? <Button variant="quiet" label={`More apps (${hidden})`} onPress={() => setShowAll(true)} /> : null}
        {showAll || hidden === 0 ? (
          <Text variant="small" muted>
            Apart from Instagram, TikTok and YouTube, only a daily total leaves your phone, never which app it was.
            {simulated ? ' On your phone you’ll be able to pick any app, or a whole category.' : ''}
          </Text>
        ) : null}
      </View>

      {settings.appIds.length > 1 ? (
        <Segmented
          value={settings.mode}
          onChange={(m) => setSettings((s) => ({ ...s, mode: m }))}
          options={[
            { value: 'group', label: 'One shared limit' },
            { value: 'per_app', label: 'A limit per app' },
          ]}
        />
      ) : null}

      {settings.appIds.length > 0 ? (
        mode === 'group' ? (
          <Stepper
            label={appsLabel(settings.appIds.map(name))}
            value={settings.groupMinutes}
            onChange={(v) => setSettings((s) => ({ ...s, groupMinutes: v }))}
            step={l.stepMinutes}
            min={l.minMinutes}
            max={l.maxMinutes}
          />
        ) : (
          settings.appIds.map((id) => (
            <Stepper
              key={id}
              label={name(id)}
              value={settings.perApp[id] ?? settings.groupMinutes}
              onChange={(v) => setSettings((s) => ({ ...s, perApp: { ...s.perApp, [id]: v } }))}
              step={l.stepMinutes}
              min={l.minMinutes}
              max={l.maxMinutes}
            />
          ))
        )
      ) : null}

      <Text variant="small" muted>
        At your limit the app locks until midnight. You can buy extra time
        {reset.maxResets > 0 ? `, and you get ${reset.maxResets === 1 ? 'one free reset' : `${reset.maxResets} free resets`} a ${periodWord[reset.period]}` : ''}.
        {editing ? ' Lowering a limit applies now; raising it applies from tomorrow.' : ''}
        {!editing && config.notifications.limitWarning.enabledByDefault && askNotifications
          ? ` We’ll send one heads-up ${config.notifications.limitWarning.minutesBefore} minutes before, so your phone will ask to allow notifications.`
          : ''}
      </Text>
      {note ? (
        <Text muted accessibilityLiveRegion="polite">
          {note}
        </Text>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({ group: { gap: space.sm } });
