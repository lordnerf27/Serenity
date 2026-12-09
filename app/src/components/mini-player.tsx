import Feather from '@expo/vector-icons/Feather';
import { useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { findTheme } from '@/data/catalog';
import { useCatalog } from '@/data/catalog-context';
import { usePlayer } from '@/player/player-context';
import { progressFraction } from '@/player/player-math';
import colors from '@/theme/colors';

import { Cover } from './cover';
import { Caption, Secondary } from './text';

/**
 * The bar above the tab bar while something is loaded (design §2).
 *
 * Rendered by the tabs layout as part of the tab bar, so it sits exactly on top of it without
 * guessing the bar's height, and it keeps playing while you move between tabs.
 */

/** Used by `ScreenScroll` to keep the last row of a list clear of the bar. */
export const MINI_PLAYER_HEIGHT = 64;

export function MiniPlayer() {
  const router = useRouter();
  const { catalog } = useCatalog();
  const { track, playing, busy, togglePlay, positionSeconds, durationSeconds } = usePlayer();

  if (track === null) return null;

  const theme = findTheme(catalog, track.themeSlug);
  const filled = `${Math.round(progressFraction(positionSeconds, durationSeconds) * 100)}%`;

  return (
    <View className="bg-bg-raised" style={{ height: MINI_PLAYER_HEIGHT }}>
      {/* A hairline of progress along the top edge — enough to read at a glance, no controls. */}
      <View className="h-0.5 bg-bg-overlay">
        <View className="h-0.5 bg-accent" style={{ width: filled }} />
      </View>

      <View className="flex-1 flex-row items-center gap-3 px-4">
        <Pressable
          className="flex-1 flex-row items-center gap-3"
          accessibilityRole="button"
          accessibilityLabel={`Open the player for ${track.title}`}
          onPress={() => router.push('/player')}
        >
          <Cover themeSlug={track.themeSlug} label={track.title} className="h-10 w-10" />
          <View className="flex-1">
            <Secondary className="text-text-primary" numberOfLines={1}>
              {track.title}
            </Secondary>
            {theme ? <Caption numberOfLines={1}>{theme.title}</Caption> : null}
          </View>
        </Pressable>

        <Pressable
          className="h-11 w-11 items-center justify-center rounded-full active:bg-bg-overlay"
          accessibilityRole="button"
          accessibilityLabel={playing ? 'Pause' : 'Play'}
          onPress={togglePlay}
        >
          {busy ? (
            <ActivityIndicator color={colors.text.primary} />
          ) : (
            <Feather name={playing ? 'pause' : 'play'} size={20} color={colors.text.primary} />
          )}
        </Pressable>
      </View>
    </View>
  );
}
