import { Linking } from 'react-native';
import { useConfig } from '@/config/ConfigProvider';
import { Button } from '@/ui/Button';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';
import { t } from '@/i18n';
import { useLanguage } from '@/i18n/LanguageProvider';

export default function NotEligibleScreen() {
  useLanguage();
  const { config } = useConfig();
  return (
    <Screen footer={<Button variant="secondary" label={t('notEligible.privacy')} onPress={() => void Linking.openURL(config.legal.privacyUrl)} />}>
      <Text variant="title" accessibilityRole="header">
        {t('notEligible.title')}
      </Text>
      <Text muted>
        {t('notEligible.body', { age: config.legal.minimumAge })}
      </Text>
      <Text muted>{t('notEligible.alternative')}</Text>
    </Screen>
  );
}
