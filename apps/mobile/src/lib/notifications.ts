import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Linking, Platform } from 'react-native';

/**
 * Local notifications only: the one heads-up before a limit (and, in M8, the
 * opt-in summaries). No push tokens, nothing sent to a server.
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
      await Notifications.setNotificationChannelAsync('limit-warning', {
        name: 'Limit heads-up',
        importance: AndroidImportance.DEFAULT,
        showBadge: false,
      });
    }
    const { status } = await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowBadge: false, allowSound: false } });
    return status === 'granted' ? 'granted' : 'denied';
  } catch {
    return 'denied';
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
