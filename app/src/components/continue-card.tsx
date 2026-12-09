import Feather from '@expo/vector-icons/Feather';
import { Pressable, View } from 'react-native';

import { findTheme } from '@/data/catalog';
import { useCatalog } from '@/data/catalog-context';
import { formatDuration } from '@/lib/format';
import type { ResumableTrack } from '@/listening/library';
import { progressFraction } from '@/player/player-math';
import { useOpenTrack } from '@/player/use-open-track';
import colors from '@/theme/colors';

import { Cover } from './cover';
import { Body, Caption } from './text';

/**
 * A track you started and did not finish (design §2, Home). Tapping it picks up where you
 * stopped — the player resumes on its own; this card only has to open the track.
 */
export function ContinueCard({ item }: { item: ResumableTrack }) {
  const { catalog } = useCatalog();
  const openTrack = useOpenTrack();
  const { track, positionSeconds } = item;
  const theme = findTheme(catalog, track.themeSlug);
  const left = formatDuration(track.durationSeconds - positionSeconds);
  const filled = `${Math.round(progressFraction(positionSeconds, track.durationSeconds) * 100)}%`;

  return (
    <Pressable
      className="rounded-2xl bg-bg-raised p-3 active:bg-bg-overlay"
      accessibilityRole="button"
      accessibilityLabel={`Continue ${track.title}${theme ? `, ${theme.title}` : ''}, ${left} left`}
      onPress={() => openTrack(track)}
    >
      <View className="flex-row items-center gap-3">
        <Cover themeSlug={track.themeSlug} label={track.title} className="h-12 w-12" />
        <View className="flex-1">
          <Body numberOfLines={1}>{track.title}</Body>
          <Caption numberOfLines={1}>
            {theme ? `${theme.title} · ` : ''}
            {left} left
          </Caption>
        </View>
        <Feather name="play" size={20} color={colors.text.primary} />
      </View>
      <View className="mt-3 h-1 overflow-hidden rounded-full bg-bg-overlay">
        <View className="h-1 bg-accent" style={{ width: filled }} />
      </View>
    </Pressable>
  );
}
