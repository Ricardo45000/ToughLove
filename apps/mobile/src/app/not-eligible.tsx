import { Linking } from 'react-native';
import { useConfig } from '@/config/ConfigProvider';
import { Button } from '@/ui/Button';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';

export default function NotEligibleScreen() {
  const { config } = useConfig();
  return (
    <Screen footer={<Button variant="secondary" label="Read our privacy policy" onPress={() => void Linking.openURL(config.legal.privacyUrl)} />}>
      <Text variant="title" accessibilityRole="header">
        ToughLove is for adults
      </Text>
      <Text muted>
        You need to be {config.legal.minimumAge} or older to use ToughLove. We haven’t created an account or stored any of your details.
      </Text>
      <Text muted>Your phone’s built-in Screen Time or Digital Wellbeing settings can help you set limits.</Text>
    </Screen>
  );
}
