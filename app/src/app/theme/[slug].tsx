import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { CatalogGate } from '@/components/catalog-gate';
import { Cover } from '@/components/cover';
import { EmptyState } from '@/components/empty-state';
import { ScreenScroll } from '@/components/screen';
import { Body, ScreenTitle, Secondary } from '@/components/text';
import { TrackRow } from '@/components/track-row';
import { findTheme, tracksInTheme, type Catalog } from '@/data/catalog';
import { useListening } from '@/listening/listening-context';

/**
 * A theme and its tracks, with how far through them you are: "4/10 done", and a ✓ or ◐ beside
 * each track (design §2).
 */
export default function ThemePage() {
  const { slug } = useLocalSearchParams<{ slug: string }>();

  return (
    <ScreenScroll>
      <BackButton />
      <View className="mt-4">
        <CatalogGate>{(catalog) => <ThemeContent catalog={catalog} slug={slug} />}</CatalogGate>
      </View>
    </ScreenScroll>
  );
}

function ThemeContent({ catalog, slug }: { catalog: Catalog; slug: string }) {
  const { progressFor } = useListening();
  const theme = findTheme(catalog, slug);

  if (!theme) {
    return (
      <>
        <ScreenTitle>Not found</ScreenTitle>
        <Secondary className="mt-2">That theme is not in the catalog.</Secondary>
      </>
    );
  }

  const tracks = tracksInTheme(catalog, theme.slug);
  const finished = tracks.filter((track) => progressFor(track.id) === 'finished').length;

  return (
    <>
      <View className="items-center">
        <Cover themeSlug={theme.slug} label={theme.title} className="h-40 w-40" />
      </View>
      <View className="mt-5">
        <ScreenTitle>{theme.title}</ScreenTitle>
        {theme.subtitle === null ? null : <Secondary className="mt-1">{theme.subtitle}</Secondary>}
      </View>
      <View className="mt-6">
        {tracks.length > 0 ? (
          <>
            <Body className="text-text-secondary">
              {tracks.length} {tracks.length === 1 ? 'track' : 'tracks'} · {finished}/
              {tracks.length} done
            </Body>
            <View className="mt-1">
              {tracks.map((track) => (
                <TrackRow key={track.id} track={track} />
              ))}
            </View>
          </>
        ) : (
          <EmptyState message="This theme's tracks will appear here." />
        )}
      </View>
    </>
  );
}
