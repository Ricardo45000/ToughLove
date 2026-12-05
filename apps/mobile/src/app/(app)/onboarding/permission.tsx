import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useExperience } from '@/experience/ExperienceProvider';
import { SetupProgress } from '@/experience/SetupProgress';
import { Button } from '@/ui/Button';
import { Screen } from '@/ui/Screen';
import { Surface } from '@/ui/Surface';
import { Text } from '@/ui/Text';
import { space } from '@/ui/theme';

/**
 * Explains the permission before the system prompt. On Android this doubles
 * as the "prominent disclosure" Google Play requires for Accessibility.
 */
export default function Permission() {
  const { grantPermission, simulated } = useExperience();
  const [error, setError] = useState<string | null>(null);
  const [declined, setDeclined] = useState(false);
  const ios = Platform.OS === 'ios';

  const onAllow = async () => {
    setError(null);
    setDeclined(false);
    const ok = await grantPermission();
    if (!ok) {
      setError(
        ios
          ? 'Screen Time access wasn’t allowed. ToughLove can’t lock apps without it. You can try again.'
          : 'Both permissions are needed to measure and lock apps. You can try again.',
      );
      return false;
    }
    router.push('/onboarding/limits');
    return true;
  };

  return (
    <Screen
      footer={
        ios ? (
          <Button label="Allow Screen Time access" onPress={onAllow} />
        ) : (
          // Google Play prominent disclosure: an explicit "agree" and an equally clear way to decline.
          <>
            <Button label="Agree and open settings" onPress={onAllow} />
            <Button variant="quiet" label="Not now" onPress={() => setDeclined(true)} />
          </>
        )
      }
    >
      <SetupProgress step="permission" />
      <Text variant="title" accessibilityRole="header">
        {ios ? 'One permission' : 'Two permissions'}
      </Text>
      <Text muted>To lock Instagram and TikTok when you reach your limit, ToughLove needs to see how long they’re open.</Text>

      <View style={styles.list}>
        {ios ? (
          <Surface>
            <Text variant="heading">Screen Time</Text>
            <Text muted>Apple asks you next. Then you pick Instagram and TikTok from your apps.</Text>
          </Surface>
        ) : (
          <>
            <Surface>
              <Text variant="heading">Usage access</Text>
              <Text muted>Counts the minutes Instagram and TikTok are open each day.</Text>
            </Surface>
            <Surface>
              <Text variant="heading">Accessibility</Text>
              <Text muted>
                Lets ToughLove see which app is in front, so it can cover a locked app with the lock screen. That’s all it reads, and
                it stays on your phone. It never reads what’s on screen or what you type.
              </Text>
            </Surface>
          </>
        )}
        <Surface>
          <Text variant="heading">What we never see</Text>
          <Text muted>
            What you watch, post, type or message. Only your daily minutes per app are saved to your account, so your history isn’t lost
            if you change phones.
          </Text>
        </Surface>
      </View>

      {simulated ? (
        <Text variant="small" muted>
          Simulator: no real permission is requested in this build.
        </Text>
      ) : null}
      {declined ? (
        <Text muted accessibilityLiveRegion="polite">
          Nothing was turned on. Without these permissions ToughLove can’t measure or lock apps, so setup waits here until you’re
          ready.
        </Text>
      ) : null}
      {error ? (
        <Text muted accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({ list: { gap: space.sm } });
