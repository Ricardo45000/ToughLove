import { Stack } from 'expo-router';
import { ExperienceProvider, onboardingStep, useExperience } from '@/experience/ExperienceProvider';
import { usePalette } from '@/ui/theme';
import { t } from '@/i18n';
import { useLanguage } from '@/i18n/LanguageProvider';

export default function AppLayout() {
  useLanguage();
  return (
    <ExperienceProvider>
      <AppStack />
    </ExperienceProvider>
  );
}

/**
 * Onboarding (fit check → permission → limits → goals → paywall) until the
 * user has a plan; then Today, Settings, and the shield.
 */
function AppStack() {
  const p = usePalette();
  const { state } = useExperience();
  const done = onboardingStep(state) === 'done';
  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,
        headerStyle: { backgroundColor: p.bg },
        headerTintColor: p.ink,
        contentStyle: { backgroundColor: p.bg },
        headerBackButtonDisplayMode: 'minimal',
      }}
    >
      <Stack.Protected guard={!done}>
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={done}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="settings" options={{ title: t('settings.title') }} />
        <Stack.Screen name="limits" options={{ title: t('settings.limits') }} />
        <Stack.Screen name="pause" options={{ headerShown: false, presentation: 'fullScreenModal', animation: 'fade' }} />
        <Stack.Screen name="blocked" options={{ headerShown: false, presentation: 'fullScreenModal', gestureEnabled: false, animation: 'fade' }} />
      </Stack.Protected>
    </Stack>
  );
}
