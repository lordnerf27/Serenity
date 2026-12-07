import { Stack } from 'expo-router';

import colors from '@/theme/colors';

/**
 * The signed-out flow: Welcome → Sign up / Sign in → Forgot password (design §1).
 *
 * Its own stack so moving between these screens pushes and pops normally without disturbing the
 * tabs, and so the whole group can be guarded in one line by the root layout.
 */
export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg.base } }}
    />
  );
}
