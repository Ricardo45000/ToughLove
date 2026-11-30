import type { ExpoConfig, ConfigContext } from 'expo/config';

/**
 * Dynamic Expo config. Secrets never live here — only public identifiers read
 * from EXPO_PUBLIC_* / build-time env (see .env.example).
 */
const IS_DEV = process.env.APP_VARIANT === 'development';
const BUNDLE_ID = process.env.APP_BUNDLE_ID ?? 'app.toughlove.mobile';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: IS_DEV ? 'ToughLove (Dev)' : 'ToughLove',
  slug: 'toughlove',
  scheme: 'toughlove',
  version: '0.1.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  ios: {
    bundleIdentifier: IS_DEV ? `${BUNDLE_ID}.dev` : BUNDLE_ID,
    supportsTablet: false,
    usesAppleSignIn: true,
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
    },
  },
  android: {
    package: IS_DEV ? `${BUNDLE_ID}.dev` : BUNDLE_ID,
    adaptiveIcon: {
      backgroundColor: '#F4F1EC',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
  },
  plugins: [
    'expo-router',
    'expo-secure-store',
    'expo-localization',
    'expo-apple-authentication',
    [
      '@react-native-google-signin/google-signin',
      // Reversed iOS client ID, e.g. com.googleusercontent.apps.1234-abcd
      { iosUrlScheme: process.env.GOOGLE_IOS_URL_SCHEME ?? 'com.googleusercontent.apps.placeholder' },
    ],
  ],
  experiments: { typedRoutes: true },
  extra: {
    eas: { projectId: process.env.EAS_PROJECT_ID },
  },
});
