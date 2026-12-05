import { router } from 'expo-router';
import { useConfig } from '@/config/ConfigProvider';
import { LimitEditor } from '@/experience/LimitEditor';
import { requestNotificationPermission } from '@/lib/notifications';

export default function OnboardingLimits() {
  const { config } = useConfig();
  return (
    <LimitEditor
      editing={false}
      onSaved={async () => {
        // Asked here, in context: the limit just set is what the heads-up is about.
        // Refusing is fine: no warning, the limit still applies.
        if (config.notifications.limitWarning.enabledByDefault) await requestNotificationPermission();
        setTimeout(() => router.push('/onboarding/goals'), 600);
      }}
    />
  );
}
