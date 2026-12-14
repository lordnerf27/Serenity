import { useState } from 'react';
import { View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { CatalogGate } from '@/components/catalog-gate';
import { EmptyState } from '@/components/empty-state';
import { ScreenScroll } from '@/components/screen';
import { Caption, ScreenTitle } from '@/components/text';
import { TextField } from '@/components/text-field';
import { TrackRow } from '@/components/track-row';
import { searchTracks, type Catalog } from '@/data/catalog';

/**
 * Search, opened from Explore: every track whose title, theme or description matches what is
 * typed, best match first (`searchTracks`). Results update as you type; there is nothing to
 * submit. Sleep sounds are included, so "rain" finds the rain.
 */
export default function SearchScreen() {
  const [query, setQuery] = useState('');

  return (
    <ScreenScroll>
      <BackButton />
      <ScreenTitle className="mt-6">Search</ScreenTitle>
      <View className="mt-6">
        <TextField
          label="Track, theme or feeling"
          kind="search"
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
          autoFocus
        />
        <CatalogGate>{(catalog) => <Results catalog={catalog} query={query} />}</CatalogGate>
      </View>
    </ScreenScroll>
  );
}

function Results({ catalog, query }: { catalog: Catalog; query: string }) {
  if (query.trim() === '') return null;

  const found = searchTracks(catalog, query);
  if (found.length === 0) {
    return <EmptyState message={`Nothing matches “${query.trim()}”. Try a theme, like “sleep”.`} />;
  }

  return (
    <>
      <Caption className="mb-2" accessibilityLiveRegion="polite">
        {found.length === 1 ? '1 track' : `${found.length} tracks`}
      </Caption>
      {found.map((track) => (
        <TrackRow key={track.id} track={track} showTheme />
      ))}
    </>
  );
}
