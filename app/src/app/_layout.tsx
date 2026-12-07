import '../global.css';

import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { AuthProvider, useAuth } from '@/auth/auth-context';
import { PlayerProvider } from '@/player/player-context';
import colors from '@/theme/colors';
import { fontAssets } from '@/theme/font-assets';

// Hold the splash screen until the fonts are registered and the stored session has been read, so
// no screen renders in a fallback face and nobody who is already signed in is shown a flash of
// the welcome screen. Rejects only if the splash screen is already hidden, which is not worth
// surfacing.
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  const fontsSettled = fontsLoaded || fontError !== null;

  // If the fonts fail, carry on with the system face rather than holding a blank app forever.
  if (!fontsSettled) {
    return null;
  }

  return (
    <AuthProvider>
      <PlayerProvider>
        <StatusBar style="light" />
        <RootStack />
      </PlayerProvider>
    </AuthProvider>
  );
}

/**
 * Which half of the app exists, decided in one place.
 *
 * `Stack.Protected` renders only the screens whose guard holds and redirects anything else, so
 * there is no screen anywhere that has to check "am I allowed to be here" — and no window in
 * which a signed-out person can reach a signed-in route by a share link or a notification.
 *
 * The three guards are mutually exclusive and cover every case, so one of them always matches:
 * mid-password-reset, signed in, or signed out.
 */
function RootStack() {
  const { isLoading, signedIn, resettingPassword } = useAuth();

  useEffect(() => {
    if (!isLoading) {
      void SplashScreen.hideAsync();
    }
  }, [isLoading]);

  // The splash screen is still up, so this is not a blank screen to anyone.
  if (isLoading) {
    return null;
  }

  return (
    <Stack
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg.base } }}
    >
      {/* A reset link signs you in, so this has to win over the signed-in screens: without it
          the app would drop you on Home having forgotten why you opened the email. */}
      <Stack.Protected guard={resettingPassword} redirectTo={signedIn ? '/' : '/welcome'}>
        <Stack.Screen name="reset-password" />
      </Stack.Protected>

      <Stack.Protected
        guard={signedIn && !resettingPassword}
        redirectTo={resettingPassword ? '/reset-password' : '/welcome'}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="theme/[slug]" />
        {/* The player rises over the tabs and leaves the audio playing when dismissed (design §3). */}
        <Stack.Screen name="player" options={{ presentation: 'modal' }} />
      </Stack.Protected>

      <Stack.Protected
        guard={!signedIn && !resettingPassword}
        redirectTo={resettingPassword ? '/reset-password' : '/'}
      >
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}
