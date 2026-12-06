import Feather from '@expo/vector-icons/Feather';
import { View } from 'react-native';

import type { Track } from '@/data/catalog';
import { formatDuration } from '@/lib/format';
import colors from '@/theme/colors';

import { Body, Caption, Secondary } from './text';

/**
 * One track in a theme's list.
 *
 * Not pressable yet: there is nowhere to go until the player exists (MED-36). Rendering it as a
 * plain row is honest — a button that does nothing is worse than no button — and it becomes a
 * Pressable when the player lands.
 */
export function TrackRow({ track }: { track: Track }) {
  return (
    <View className="flex-row items-center gap-3 py-3">
      <View className="flex-1">
        <Body numberOfLines={1}>{track.title}</Body>
        <Secondary className="mt-0.5" numberOfLines={2}>
          {track.description}
        </Secondary>
      </View>
      {track.premium ? (
        <Feather name="lock" size={14} color={colors.text.muted} />
      ) : (
        <View className="rounded-full bg-bg-overlay px-2 py-0.5">
          <Caption className="text-accent-soft">Free</Caption>
        </View>
      )}
      <Secondary className="w-14 text-right">{formatDuration(track.durationSeconds)}</Secondary>
    </View>
  );
}
