import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/auth-context';
import { NOT_CONFIGURED_PROBLEM } from '@/auth/auth-errors';
import { PrimaryButton, SecondaryButton } from '@/components/button';
import { Notice } from '@/components/notice';
import { Caption, Body, ScreenTitle } from '@/components/text';

/**
 * The first screen anyone sees: one calm line, and the two ways in (design §2).
 *
 * Deliberately quiet — no feature list, no screenshots, no carousel. The pitch is the onboarding
 * step after sign-up, where it can be about the person rather than about the app.
 *
 * Two things in the wireframe are not here yet and are not faked: the slow drifting haze behind
 * the title (MED-61, it needs the cover-art direction) and the Terms and Privacy links (MED-75,
 * there are no documents to link to). The disclaimer line stays, because it is true already.
 */
export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { canAuthenticate } = useAuth();

  return (
    <View
      className="flex-1 justify-between bg-bg-base px-5"
      style={{ paddingTop: insets.top + 64, paddingBottom: insets.bottom + 24 }}
    >
      <View>
        {/* The name is the working title until MED-6 picks the real one. */}
        <ScreenTitle>Serenity</ScreenTitle>
        <Body className="mt-3 text-text-secondary">lo-fi calm, ten minutes a day</Body>
      </View>

      <View>
        {canAuthenticate ? null : <Notice tone="error" message={NOT_CONFIGURED_PROBLEM.message} />}

        <PrimaryButton label="Start your free week" onPress={() => router.push('/sign-up')} />
        <View className="mt-3">
          <SecondaryButton
            label="I already have an account"
            onPress={() => router.push('/sign-in')}
          />
        </View>

        <Caption className="mt-6 text-text-muted">
          Serenity is for relaxation and focus. It is not medical advice or treatment.
        </Caption>
      </View>
    </View>
  );
}
