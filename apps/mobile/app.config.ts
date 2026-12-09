import type { ExpoConfig, ConfigContext } from "expo/config";

/**
 * Splash backgrounds = theme.ts `bg`. Native config only takes hex, and this
 * file can't import TS modules, so they're converted once from OKLCH:
 * light oklch(0.96 0.007 80), dark oklch(0.17 0.004 70).
 */
const SPLASH_LIGHT = "#f4f1ed";
const SPLASH_DARK = "#110f0e";

/**
 * Dynamic Expo config. Secrets never live here — only public identifiers read
 * from EXPO_PUBLIC_* / build-time env (see .env.example).
 */
const IS_DEV = process.env.APP_VARIANT === "development";
/** Public EAS project ID (not a secret). EAS ignores .env, so it is committed. */
const EAS_PROJECT_ID =
  process.env.EAS_PROJECT_ID || "bef1dcbb-3539-466f-bb31-557725db1ce6";
const BUNDLE_ID = process.env.APP_BUNDLE_ID ?? "app.toughlove.mobile";

/**
 * Store builds are blocked until the simulator is gone: the app still fakes
 * Screen Time (native modules arrive in M2/M3) and purchases (RevenueCat, M7).
 * Shipping that would fail review and mislead users. Remove this guard in the
 * milestone that lands the last of those three.
 */
if (process.env.EAS_BUILD_PROFILE === "production") {
  throw new Error(
    'Production builds are blocked: Screen Time is simulated until the native modules (M2 iOS, M3 Android) and purchases until RevenueCat (M7). See README "Milestones".',
  );
}

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: IS_DEV ? "ToughLove (Dev)" : "ToughLove",
  slug: "toughlove",
  scheme: "toughlove",
  version: "0.1.0",
  orientation: "portrait",
  icon: "./assets/icon.png",
  userInterfaceStyle: "automatic",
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
      backgroundColor: "#F4F1EC",
      foregroundImage: "./assets/android-icon-foreground.png",
      backgroundImage: "./assets/android-icon-background.png",
      monochromeImage: "./assets/android-icon-monochrome.png",
    },
    predictiveBackGestureEnabled: false,
  },
  plugins: [
    "expo-router",
    [
      "expo-splash-screen",
      {
        // The "Way out" mark (assets/brand/mark.js) on the app's background colours (theme.ts bg, light and dark).
        image: "./assets/splash-icon.png",
        imageWidth: 140,
        backgroundColor: SPLASH_LIGHT,
        dark: {
          image: "./assets/splash-icon.png",
          backgroundColor: SPLASH_DARK,
        },
      },
    ],
    "expo-font",
    "expo-secure-store",
    // Languages the app ships (src/i18n). Lets iOS show its own prompts and
    // pickers in that language, and Android 13+ offer a per-app language.
    // No right-to-left language yet, so keep the layout left-to-right
    // (an Arabic phone gets English text, not a mirrored English layout).
    [
      "expo-localization",
      { supportedLocales: ["en", "fr", "de", "es", "pt", "pl"], supportsRTL: false },
    ],
    "expo-apple-authentication",
    // Local notifications only: no push entitlement (aps-environment).
    ["expo-notifications", { enableRemoteNotifications: false }],
    [
      "@react-native-google-signin/google-signin",
      // Reversed iOS client ID, e.g. com.googleusercontent.apps.1234-abcd
      {
        iosUrlScheme:
          process.env.GOOGLE_IOS_URL_SCHEME ??
          "com.googleusercontent.apps.placeholder",
      },
    ],
  ],
  // Over-the-air updates (EAS Update): JS and asset changes reach installed
  // builds on the same channel without a reinstall. A change to native code
  // changes the fingerprint, so it needs a new build instead.
  // EXPO_GO_UPDATE=1 (the auto-update workflow): publish for Expo Go, which
  // only loads updates whose runtime is the SDK version ("exposdk:58.0.0").
  runtimeVersion:
    process.env.EXPO_GO_UPDATE === "1"
      ? { policy: "sdkVersion" }
      : { policy: "fingerprint" },
  updates: {
    url: `https://u.expo.dev/${EAS_PROJECT_ID}`,
    checkAutomatically: "ON_LOAD",
    fallbackToCacheTimeout: 0,
  },
  // Published updates are for phones only (the web build is local testing).
  ...(process.env.EAS_UPDATE_NATIVE_ONLY === "1"
    ? { platforms: ["ios", "android"] as ExpoConfig["platforms"] }
    : null),
  experiments: { typedRoutes: true },
  extra: {
    eas: { projectId: EAS_PROJECT_ID },
  },
});
