import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { Cover } from '@/components/cover';
import { EmptyState } from '@/components/empty-state';
import { ScreenScroll } from '@/components/screen';
import { Body, ScreenTitle, Secondary } from '@/components/text';
import { TrackRow } from '@/components/track-row';
import { findTheme, tracksInTheme } from '@/data/catalog';

/**
 * A theme and its tracks.
 *
 * The wireframe also shows per-track progress ("4/10 done", finished and started marks). That
 * needs listening history, so it arrives with MED-38.
 */
export default function ThemePage() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const theme = findTheme(slug);

  if (!theme) {
    return (
      <ScreenScroll>
        <BackButton />
        <View className="mt-4">
          <ScreenTitle>Not found</ScreenTitle>
          <Secondary className="mt-2">That theme is not in the catalog.</Secondary>
        </View>
      </ScreenScroll>
    );
  }

  const tracks = tracksInTheme(theme.slug);

  return (
    <ScreenScroll>
      <BackButton />
      <View className="mt-4 items-center">
        <Cover themeSlug={theme.slug} label={theme.title} className="h-40 w-40" />
      </View>
      <View className="mt-5">
        <ScreenTitle>{theme.title}</ScreenTitle>
        <Secondary className="mt-1">{theme.subtitle}</Secondary>
      </View>
      <View className="mt-6">
        {tracks.length > 0 ? (
          <>
            <Body className="text-text-secondary">
              {tracks.length} {tracks.length === 1 ? 'track' : 'tracks'}
            </Body>
            <View className="mt-1">
              {tracks.map((track) => (
                <TrackRow key={track.slug} track={track} />
              ))}
            </View>
          </>
        ) : (
          <EmptyState message="The scripts for this theme are still being written. Its ten tracks will appear here." />
        )}
      </View>
    </ScreenScroll>
  );
}
