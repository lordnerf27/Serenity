import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { SecondaryButton } from '@/components/button';
import { CatalogGate } from '@/components/catalog-gate';
import { ErrorState } from '@/components/error-state';
import { LoadingBlocks } from '@/components/loading-blocks';
import { ScreenScroll } from '@/components/screen';
import { ScreenTitle, Secondary } from '@/components/text';
import { TrackRow } from '@/components/track-row';
import type { Catalog } from '@/data/catalog';
import { useFavourites } from '@/favourites/favourites-context';
import { favouriteTracks } from '@/listening/library';

/** Your favourite tracks, most recently added first (MED-39). The heart on the player adds them. */
export default function FavouritesScreen() {
  return (
    <ScreenScroll>
      <BackButton />
      <ScreenTitle className="mt-6">Favourites</ScreenTitle>
      <View className="mt-6">
        <CatalogGate>{(catalog) => <FavouritesContent catalog={catalog} />}</CatalogGate>
      </View>
    </ScreenScroll>
  );
}

function FavouritesContent({ catalog }: { catalog: Catalog }) {
  const router = useRouter();
  const { trackIds, status, reload } = useFavourites();

  if (status === 'loading') return <LoadingBlocks />;
  if (status === 'error') {
    return <ErrorState message="Your favourites could not be loaded." onRetry={reload} />;
  }

  const tracks = favouriteTracks(trackIds, catalog);
  if (tracks.length === 0) {
    // The empty-library wording and button from design §2.
    return (
      <View className="rounded-2xl bg-bg-raised p-5">
        <Secondary>
          Nothing here yet. Tap the heart on the player and your favourite tracks will show up here.
        </Secondary>
        <View className="mt-4">
          <SecondaryButton label="Explore" onPress={() => router.push('/explore')} />
        </View>
      </View>
    );
  }

  return tracks.map((track) => <TrackRow key={track.id} track={track} showTheme />);
}
