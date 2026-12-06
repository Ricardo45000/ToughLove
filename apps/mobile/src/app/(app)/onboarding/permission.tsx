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
import { t } from '@/i18n';
import { useLanguage } from '@/i18n/LanguageProvider';

/**
 * Explains the permission before the system prompt. On Android this doubles
 * as the "prominent disclosure" Google Play requires for Accessibility.
 */
export default function Permission() {
  useLanguage();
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
          ? t('perm.errorIos')
          : t('perm.errorAndroid'),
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
          <Button label={t('perm.allowIos')} onPress={onAllow} />
        ) : (
          // Google Play prominent disclosure: an explicit "agree" and an equally clear way to decline.
          <>
            <Button label={t('perm.agree')} onPress={onAllow} />
            <Button variant="quiet" label={t('common.notNow')} onPress={() => setDeclined(true)} />
          </>
        )
      }
    >
      <SetupProgress step="permission" />
      <Text variant="title" accessibilityRole="header">
        {ios ? t('perm.titleIos') : t('perm.titleAndroid')}
      </Text>
      <Text muted>{t('perm.body')}</Text>

      <View style={styles.list}>
        {ios ? (
          <Surface>
            <Text variant="heading">{t('perm.screenTime')}</Text>
            <Text muted>{t('perm.screenTimeBody')}</Text>
          </Surface>
        ) : (
          <>
            <Surface>
              <Text variant="heading">{t('perm.usage')}</Text>
              <Text muted>{t('perm.usageBody')}</Text>
            </Surface>
            <Surface>
              <Text variant="heading">{t('perm.a11y')}</Text>
              <Text muted>{t('perm.a11yBody')}</Text>
            </Surface>
          </>
        )}
        <Surface>
          <Text variant="heading">{t('perm.never')}</Text>
          <Text muted>{t('perm.neverBody')}</Text>
        </Surface>
      </View>

      {simulated ? (
        <Text variant="small" muted>
          {t('perm.simulator')}
        </Text>
      ) : null}
      {declined ? (
        <Text muted accessibilityLiveRegion="polite">
          {t('perm.declined')}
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
