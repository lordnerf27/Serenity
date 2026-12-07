import Feather from '@expo/vector-icons/Feather';
import { Pressable, View } from 'react-native';

import type { Track } from '@/data/catalog';
import { formatDuration } from '@/lib/format';
import { usePlayer } from '@/player/player-context';
import { useOpenTrack } from '@/player/use-open-track';
import colors from '@/theme/colors';

import { Body, Caption, Secondary } from './text';

/**
 * One track in a theme's list. Tapping it starts the track and opens the player.
 *
 * The wireframe also shows per-track progress (✓ finished, ◐ started). That needs listening
 * history, so it arrives with MED-38.
 */
export function TrackRow({ track }: { track: Track }) {
  const openTrack = useOpenTrack();
  const { track: current, playing } = usePlayer();
  const isCurrent = current?.themeSlug === track.themeSlug && current?.slug === track.slug;

  return (
    <Pressable
      className="-mx-2 flex-row items-center gap-3 rounded-2xl px-2 py-3 active:bg-bg-raised"
      accessibilityRole="button"
      accessibilityState={{ selected: isCurrent }}
      accessibilityLabel={`${track.title}, ${formatDuration(track.durationSeconds)}`}
      onPress={() => openTrack(track)}
    >
      <View className="flex-1">
        <Body className={isCurrent ? 'text-warm' : undefined} numberOfLines={1}>
          {track.title}
        </Body>
        <Secondary className="mt-0.5" numberOfLines={2}>
          {track.description}
        </Secondary>
      </View>
      {isCurrent && playing ? (
        // The warm tone is this palette's "now playing" marker (design §3).
        <Feather name="volume-2" size={14} color={colors.warm.DEFAULT} />
      ) : null}
      {track.premium ? (
        <Feather name="lock" size={14} color={colors.text.muted} />
      ) : (
        <View className="rounded-full bg-bg-overlay px-2 py-0.5">
          <Caption className="text-accent-soft">Free</Caption>
        </View>
      )}
      <Secondary className="w-14 text-right">{formatDuration(track.durationSeconds)}</Secondary>
    </Pressable>
  );
}
