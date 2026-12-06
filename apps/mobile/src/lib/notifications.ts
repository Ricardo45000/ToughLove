import * as Notifications from 'expo-notifications';
import { AndroidImportance, SchedulableTriggerInputTypes } from 'expo-notifications';
import { Linking, Platform } from 'react-native';

/**
 * Local notifications only: the one heads-up before a limit, the reminder
 * before a free trial ends (and, in M8, the opt-in summaries). No push
 * tokens, nothing sent to a server.
 */
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false, // quiet UI: never badges
  }),
});

export type NotificationPermission = 'granted' | 'denied' | 'undetermined';

export async function notificationPermission(): Promise<NotificationPermission> {
  try {
    const { status } = await Notifications.getPermissionsAsync();
    return status === 'granted' ? 'granted' : status === 'denied' ? 'denied' : 'undetermined';
  } catch {
    return 'undetermined';
  }
}

/** Asks once, in context. If already refused, the system won't ask again: send people to Settings instead. */
export async function requestNotificationPermission(): Promise<NotificationPermission> {
  try {
    const current = await notificationPermission();
    if (current !== 'undetermined') return current;
    // Android 13+ only shows the prompt once a channel exists; without one it would appear later, out of context.
    if (Platform.OS === 'android') {
      await ensureChannels();
    }
    const { status } = await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowBadge: false, allowSound: false } });
    return status === 'granted' ? 'granted' : 'denied';
  } catch {
    return 'denied';
  }
}

async function ensureChannels() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync('limit-warning', { name: 'Limit heads-up', importance: AndroidImportance.DEFAULT, showBadge: false });
  await Notifications.setNotificationChannelAsync('account', { name: 'Trial and plan', importance: AndroidImportance.DEFAULT, showBadge: false });
}

const TRIAL_REMINDER = 'trial-reminder';
const DAY = 86_400_000;

/**
 * One reminder 2 days before a free trial turns into a paid plan, at 18:00
 * local time. Replaces any earlier one. Does nothing without permission or
 * if that moment has passed.
 */
export async function scheduleTrialReminder(trialEndsAt: string, billed: string): Promise<void> {
  try {
    await cancelTrialReminder();
    if ((await notificationPermission()) !== 'granted') return;
    const at = new Date(new Date(trialEndsAt).getTime() - 2 * DAY);
    at.setHours(18, 0, 0, 0);
    if (at.getTime() <= Date.now()) return;
    await ensureChannels();
    await Notifications.scheduleNotificationAsync({
      identifier: TRIAL_REMINDER,
      content: { title: 'Your free trial ends in 2 days', body: `Then ${billed}. To stop it, cancel in your store settings before then.` },
      trigger: { type: SchedulableTriggerInputTypes.DATE, date: at, channelId: 'account' },
    });
  } catch {
    // Best effort.
  }
}

export async function cancelTrialReminder(): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(TRIAL_REMINDER);
  } catch {
    // Nothing scheduled.
  }
}

export function openNotificationSettings() {
  void Linking.openSettings();
}

/** Shows a notification now. Silently does nothing without permission: the limit still applies. */
export async function notifyNow(title: string, body: string): Promise<void> {
  try {
    if ((await notificationPermission()) !== 'granted') return;
    await Notifications.scheduleNotificationAsync({ content: { title, body }, trigger: null });
  } catch {
    // Best effort.
  }
}
