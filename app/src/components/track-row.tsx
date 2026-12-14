import Feather from '@expo/vector-icons/Feather';
import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';

import { findTheme, type Track } from '@/data/catalog';
import { useCatalog } from '@/data/catalog-context';
import { formatDuration } from '@/lib/format';
import { useListening } from '@/listening/listening-context';
import { usePlayer } from '@/player/player-context';
import { useOpenTrack } from '@/player/use-open-track';
import colors from '@/theme/colors';

import { Body, Caption, Secondary } from './text';

/**
 * One track in a list. Tapping a meditation opens its detail page (design §2: theme page → track
 * detail → player); tapping a sleep sound starts it at once, because a loop has nothing to read
 * about and is chosen to be heard.
 *
 * The mark on the left is the wireframe's per-track progress (design §2, theme page): ✓ finished,
 * ◐ started, nothing for not yet played. An empty slot is kept for unplayed tracks so the titles
 * stay in one column.
 *
 * `showTheme` puts the theme's name under the title, for lists that mix themes.
 */
export function TrackRow({ track, showTheme = false }: { track: Track; showTheme?: boolean }) {
  const { catalog } = useCatalog();
  const themeTitle = showTheme ? findTheme(catalog, track.themeSlug)?.title : undefined;
  const router = useRouter();
  const openTrack = useOpenTrack();
  const { track: current, playing } = usePlayer();
  const { progressFor } = useListening();
  const isCurrent = current?.id === track.id;
  const progress = progressFor(track.id);
  const progressLabel =
    progress === 'finished' ? ', finished' : progress === 'started' ? ', started' : '';

  return (
    <Pressable
      className="-mx-2 flex-row items-center gap-3 rounded-2xl px-2 py-3 active:bg-bg-raised"
      accessibilityRole="button"
      accessibilityState={{ selected: isCurrent }}
      accessibilityLabel={`${track.title}${themeTitle === undefined ? '' : `, ${themeTitle}`}, ${formatDuration(track.durationSeconds)}${progressLabel}`}
      onPress={() =>
        track.kind === 'sleep'
          ? openTrack(track)
          : router.push({ pathname: '/track/[id]', params: { id: track.id } })
      }
    >
      <View className="w-5 items-center">
        {progress === 'finished' ? (
          <Feather name="check" size={16} color={colors.accent.soft} />
        ) : progress === 'started' ? (
          <View className="h-3 w-3 overflow-hidden rounded-full border border-accent-soft">
            <View className="h-full w-1/2 bg-accent-soft" />
          </View>
        ) : null}
      </View>
      <View className="flex-1">
        <Body className={isCurrent ? 'text-warm' : undefined} numberOfLines={1}>
          {track.title}
        </Body>
        {themeTitle === undefined ? null : (
          <Caption className="mt-0.5" numberOfLines={1}>
            {themeTitle}
          </Caption>
        )}
        {track.description === null ? null : (
          <Secondary className="mt-0.5" numberOfLines={2}>
            {track.description}
          </Secondary>
        )}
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
