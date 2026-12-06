import { Platform } from 'react-native';

/**
 * Where the user manages or cancels a subscription. Apps can't cancel store
 * subscriptions themselves (App Store 3.1.2, Google Play subscriptions policy).
 */
export function manageSubscriptionUrl(): string {
  if (Platform.OS === 'ios') return 'https://apps.apple.com/account/subscriptions';
  // TODO(M7): add ?sku=<product>&package=<app> from RevenueCat's active entitlement.
  return 'https://play.google.com/store/account/subscriptions';
}
