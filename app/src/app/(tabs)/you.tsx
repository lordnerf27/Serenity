import Feather from '@expo/vector-icons/Feather';
import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';

import { EmptyState } from '@/components/empty-state';
import { Screen } from '@/components/screen';
import { Body, Secondary } from '@/components/text';
import { useProfile } from '@/profile/profile-context';
import colors from '@/theme/colors';

/**
 * You. The wireframe's streak, weekly chart, Favourites, History and Stats rows each need
 * listening history, which nothing collects yet (MED-38 to MED-40), so they arrive with it.
 *
 * Settings is here now because it has real things in it (MED-44).
 */
export default function You() {
  const router = useRouter();
  const { displayName } = useProfile();

  return (
    <Screen title="You">
      {displayName === null ? null : <Body className="-mt-2 mb-6">{displayName}</Body>}

      <EmptyState message="Your listening history, favourites, streak and stats will live here." />

      <View className="mt-8">
        <Row label="Settings" onPress={() => router.push('/settings')} />
      </View>
    </Screen>
  );
}

/** A tappable row with a chevron — the shape the rest of this screen will be built from. */
function Row({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      className="min-h-[56px] flex-row items-center justify-between rounded-2xl bg-bg-raised px-4 active:bg-bg-overlay"
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Secondary className="text-text-primary">{label}</Secondary>
      <Feather name="chevron-right" size={20} color={colors.text.secondary} />
    </Pressable>
  );
}
