import { Pressable } from 'react-native';

import { findTheme, type Track } from '@/data/catalog';
import { useCatalog } from '@/data/catalog-context';
import { formatDuration } from '@/lib/format';
import { useOpenTrack } from '@/player/use-open-track';

import { Cover } from './cover';
import { Caption, Secondary } from './text';

/** A track in a horizontal row on Home. Tapping it starts the track and opens the player. */
export function TrackTile({ track }: { track: Track }) {
  const { catalog } = useCatalog();
  const theme = findTheme(catalog, track.themeSlug);
  const openTrack = useOpenTrack();

  return (
    <Pressable
      className="w-32 active:opacity-70"
      accessibilityRole="button"
      accessibilityLabel={`${track.title}, ${formatDuration(track.durationSeconds)}`}
      onPress={() => openTrack(track)}
    >
      <Cover themeSlug={track.themeSlug} label={track.title} className="h-32 w-32" />
      <Secondary className="mt-2 text-text-primary" numberOfLines={2}>
        {track.title}
      </Secondary>
      <Caption className="mt-0.5" numberOfLines={1}>
        {theme ? `${theme.title} · ` : ''}
        {formatDuration(track.durationSeconds)}
      </Caption>
    </Pressable>
  );
}
