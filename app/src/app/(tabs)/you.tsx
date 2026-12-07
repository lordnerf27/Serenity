import { View } from 'react-native';

import { useAuth } from '@/auth/auth-context';
import { SecondaryButton } from '@/components/button';
import { EmptyState } from '@/components/empty-state';
import { Screen } from '@/components/screen';
import { Secondary } from '@/components/text';

/**
 * You. Holds Library, Stats and Settings once there is listening history (MED-38 to MED-40) and a
 * settings screen (MED-44).
 *
 * Sign out is here rather than waiting for MED-44 because an app you can sign into and not out of
 * cannot be tested twice, and because it is the one thing on this screen that works today. Name,
 * streak and the weekly chart in the wireframe need data nothing is collecting yet.
 */
export default function You() {
  const { session, signOut } = useAuth();

  return (
    <Screen title="You">
      <EmptyState message="Your listening history, favourites, streak and settings will live here." />

      <View className="mt-8">
        {session === null ? null : (
          <Secondary className="mb-3">Signed in as {session.user.email}</Secondary>
        )}
        <SecondaryButton label="Sign out" onPress={() => void signOut()} />
      </View>
    </Screen>
  );
}
