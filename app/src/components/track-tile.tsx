import { View } from 'react-native';

import type { Track } from '@/data/catalog';
import { findTheme } from '@/data/catalog';
import { formatDuration } from '@/lib/format';

import { Cover } from './cover';
import { Caption, Secondary } from './text';

/**
 * A track in a horizontal row on Home. Not pressable yet, for the reason given in track-row.tsx:
 * the player is MED-36.
 */
export function TrackTile({ track }: { track: Track }) {
  const theme = findTheme(track.themeSlug);

  return (
    <View className="w-32">
      <Cover themeSlug={track.themeSlug} label={track.title} className="h-32 w-32" />
      <Secondary className="mt-2 text-text-primary" numberOfLines={2}>
        {track.title}
      </Secondary>
      <Caption className="mt-0.5" numberOfLines={1}>
        {theme ? `${theme.title} · ` : ''}
        {formatDuration(track.durationSeconds)}
      </Caption>
    </View>
  );
}
