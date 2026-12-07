import { Stack } from 'expo-router';

import colors from '@/theme/colors';

/**
 * The questions asked once, after the first sign-in: the reason, the daily reminder, then the
 * trial offer (design §1).
 *
 * The reminder step waited for the notifications themselves (MED-43) rather than shipping as a
 * question with nothing behind it — asking what time someone wants a nudge and then never sending
 * one is worse than not asking. The notifications exist now, so the step is here.
 */
export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg.base } }}
    />
  );
}
