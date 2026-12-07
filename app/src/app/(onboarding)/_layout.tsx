import { Stack } from 'expo-router';

import colors from '@/theme/colors';

/**
 * The questions asked once, after the first sign-in: the reason, then the trial offer (design §1).
 *
 * The reminder step in the wireframe is not here. It belongs with the notifications themselves
 * (MED-43) — asking what time someone wants a nudge, and then never sending one, is worse than
 * not asking.
 */
export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg.base } }}
    />
  );
}
