import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TextButton } from '@/components/button';
import { MoodPicker } from '@/components/mood-picker';
import { ScreenTitle, Secondary } from '@/components/text';
import { findTrack } from '@/data/catalog';
import { useCatalog } from '@/data/catalog-context';
import type { Mood } from '@/mood/moods';
import { usePlayer } from '@/player/player-context';

/**
 * The mood check-in before a meditation (MED-41, design §2): "How are you feeling right now?"
 *
 * Reached from `useOpenTrack` when a meditation starts from the top. Answering or skipping starts
 * the track and swaps this screen for the player, so the back gesture from the player goes to
 * wherever the track was tapped rather than back to the question.
 */
export default function CheckInScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { track: trackId } = useLocalSearchParams<{ track: string }>();
  const { catalog } = useCatalog();
  const { openTrack } = usePlayer();

  const track = typeof trackId === 'string' ? findTrack(catalog, trackId) : undefined;
  // A link with no track, or one the catalog no longer has: nothing to check in for.
  if (track === undefined) return <Redirect href="/" />;

  function start(mood: Mood | null) {
    if (track === undefined) return;
    openTrack(track, mood);
    router.replace('/player');
  }

  return (
    <View
      className="flex-1 justify-center bg-bg-base px-5"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom + 24 }}
    >
      <ScreenTitle className="text-center" accessibilityRole="header">
        How are you feeling right now?
      </ScreenTitle>
      <Secondary className="mb-10 mt-2 text-center">Before {track.title}</Secondary>

      <MoodPicker onPick={start} />

      <View className="mt-10 items-center">
        <TextButton label="Skip" onPress={() => start(null)} />
      </View>
    </View>
  );
}
