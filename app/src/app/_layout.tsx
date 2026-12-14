import '../global.css';

import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import type { Href } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { AuthProvider, useAuth } from '@/auth/auth-context';
import { CompletionWatcher } from '@/components/completion-watcher';
import { CatalogProvider } from '@/data/catalog-context';
import { FavouritesProvider } from '@/favourites/favourites-context';
import { ListeningProvider } from '@/listening/listening-context';
import { OnboardingProvider, useOnboarding } from '@/onboarding/onboarding-context';
import { PlayerProvider } from '@/player/player-context';
import { ProfileProvider } from '@/profile/profile-context';
import colors from '@/theme/colors';
import { fontAssets } from '@/theme/font-assets';

// Hold the splash screen until the fonts are registered and the stored session and answers have
// been read, so no screen renders in a fallback face and nobody who is already signed in is shown
// a flash of the welcome screen. Rejects only if the splash screen is already hidden, which is not
// worth surfacing.
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  const fontsSettled = fontsLoaded || fontError !== null;

  // If the fonts fail, carry on with the system face rather than holding a blank app forever.
  if (!fontsSettled) {
    return null;
  }

  // The catalog does not depend on who is signed in (D20), so it sits outside auth; listening
  // history and favourites belong to an account and sit inside it. The player records listens,
  // so it sits inside both.
  return (
    <CatalogProvider>
      <AuthProvider>
        <ProfileProvider>
          <OnboardingProvider>
            <ListeningProvider>
              <FavouritesProvider>
                <PlayerProvider>
                  <StatusBar style="light" />
                  <RootStack />
                </PlayerProvider>
              </FavouritesProvider>
            </ListeningProvider>
          </OnboardingProvider>
        </ProfileProvider>
      </AuthProvider>
    </CatalogProvider>
  );
}

/**
 * Which part of the app exists, decided in one place.
 *
 * `Stack.Protected` renders only the screens whose guard holds and redirects anything else, so no
 * screen has to check "am I allowed to be here" for itself — and there is no window in which a
 * share link or a notification reaches a signed-in route while signed out, or skips onboarding.
 *
 * The four guards are mutually exclusive and cover every state, so exactly one matches:
 * mid-password-reset, signed in and not yet asked the questions, signed in and done, signed out.
 * `destination` is the single answer to "where should this person be", which every guard redirects
 * to — written once, so no two guards can send someone back and forth between them.
 */
function RootStack() {
  const { isLoading: authLoading, signedIn, resettingPassword } = useAuth();
  const { isLoading: answersLoading, needed: onboardingNeeded } = useOnboarding();
  const isLoading = authLoading || answersLoading;

  useEffect(() => {
    if (!isLoading) {
      void SplashScreen.hideAsync();
    }
  }, [isLoading]);

  // The splash screen is still up, so this is not a blank screen to anyone.
  if (isLoading) {
    return null;
  }

  const destination: Href = resettingPassword
    ? '/reset-password'
    : !signedIn
      ? '/welcome'
      : onboardingNeeded
        ? '/reason'
        : '/';

  const inApp = signedIn && !resettingPassword && !onboardingNeeded;

  return (
    <>
      <Stack
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg.base } }}
      >
        {/* A reset link signs you in, so this has to win over everything else: without it the app
          would drop you on Home having forgotten why you opened the email. */}
        <Stack.Protected guard={resettingPassword} redirectTo={destination}>
          <Stack.Screen name="reset-password" />
        </Stack.Protected>

        <Stack.Protected
          guard={signedIn && !resettingPassword && onboardingNeeded}
          redirectTo={destination}
        >
          <Stack.Screen name="(onboarding)" />
        </Stack.Protected>

        <Stack.Protected guard={inApp} redirectTo={destination}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="theme/[slug]" />
          <Stack.Screen name="track/[id]" />
          <Stack.Screen name="breathe" />
          <Stack.Screen name="settings" />
          <Stack.Screen name="favourites" />
          <Stack.Screen name="history" />
          <Stack.Screen name="stats" />
          <Stack.Screen name="recap" />
          <Stack.Screen name="search" />
          {/* The player rises over the tabs and leaves the audio playing when dismissed (design §3). */}
          <Stack.Screen name="player" options={{ presentation: 'modal' }} />
          {/* The mood check-in before a meditation, and the completion card after it (MED-41). */}
          <Stack.Screen name="check-in" options={{ presentation: 'modal' }} />
          <Stack.Screen
            name="complete"
            options={{ presentation: 'modal', gestureEnabled: false }}
          />
        </Stack.Protected>

        <Stack.Protected guard={!signedIn && !resettingPassword} redirectTo={destination}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
      </Stack>
      {inApp ? <CompletionWatcher /> : null}
    </>
  );
}
