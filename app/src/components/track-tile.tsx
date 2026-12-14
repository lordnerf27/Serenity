import { useRouter } from 'expo-router';
import { Pressable } from 'react-native';

import { findTheme, type Track } from '@/data/catalog';
import { useCatalog } from '@/data/catalog-context';
import { formatDuration } from '@/lib/format';

import { Cover } from './cover';
import { Caption, Secondary } from './text';

/** A meditation in a horizontal row on Home. Tapping it opens the track's detail page. */
export function TrackTile({ track }: { track: Track }) {
  const { catalog } = useCatalog();
  const theme = findTheme(catalog, track.themeSlug);
  const router = useRouter();

  return (
    <Pressable
      className="w-32 active:opacity-70"
      accessibilityRole="button"
      accessibilityLabel={`${track.title}, ${formatDuration(track.durationSeconds)}`}
      onPress={() => router.push({ pathname: '/track/[id]', params: { id: track.id } })}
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
