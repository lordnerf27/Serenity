import '../global.css';

import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { PlayerProvider } from '@/player/player-context';
import colors from '@/theme/colors';
import { fontAssets } from '@/theme/font-assets';

// Hold the splash screen until the fonts are registered, so no screen renders in a fallback face.
// Rejects only if the splash screen is already hidden, which is not worth surfacing.
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  const fontsSettled = fontsLoaded || fontError !== null;

  useEffect(() => {
    if (fontsSettled) {
      void SplashScreen.hideAsync();
    }
  }, [fontsSettled]);

  // If the fonts fail, carry on with the system face rather than holding a blank app forever.
  if (!fontsSettled) {
    return null;
  }

  return (
    <PlayerProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg.base } }}
      >
        {/* The player rises over the tabs and leaves the audio playing when dismissed (design §3). */}
        <Stack.Screen name="player" options={{ presentation: 'modal' }} />
      </Stack>
    </PlayerProvider>
  );
}
