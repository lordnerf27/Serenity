import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { EmptyState } from '@/components/empty-state';
import { Screen } from '@/components/screen';
import { Caption, SectionTitle, Secondary } from '@/components/text';
import { ThemeCard } from '@/components/theme-card';
import { TrackRow } from '@/components/track-row';
import { themes } from '@/data/catalog';
import { LENGTH_BANDS, tracksInBand, type LengthBandId } from '@/data/length-bands';

/**
 * Explore: the themes, two to a row, with a last odd one spanning the full width as the wireframe
 * in docs/design/README.md §2 shows, and the wireframe's "By length" chips under them.
 *
 * The grid is half-width cells with their own padding rather than a `gap`, so the columns are
 * exactly 50% and cannot reflow to one per row on a narrow phone.
 *
 * Picking a length shows tracks from every theme, shortest first, because "I have ten minutes" is
 * not a question about themes. Only Stress Relief has tracks today (MED-54 to MED-57), so that is
 * all the filter can find — the rows say which track, not which theme, and that is worth revisiting
 * once there is more than one theme to confuse.
 */
export default function Explore() {
  const ordered = [...themes].sort((a, b) => a.sortOrder - b.sortOrder);
  const [band, setBand] = useState<LengthBandId | null>(null);
  const found = band === null ? [] : tracksInBand(band);

  return (
    <Screen title="Explore">
      <View className="-mx-1.5 flex-row flex-wrap">
        {ordered.map((theme, index) => {
          const spansRow = ordered.length % 2 === 1 && index === ordered.length - 1;

          return (
            <View key={theme.slug} className={`${spansRow ? 'w-full' : 'w-1/2'} px-1.5 pb-3`}>
              <ThemeCard theme={theme} />
            </View>
          );
        })}
      </View>

      <View className="mt-8">
        <SectionTitle>By length</SectionTitle>
        <Caption className="mb-4 mt-1">When you know how long you have.</Caption>

        <View className="-mx-1 flex-row flex-wrap">
          {LENGTH_BANDS.map((choice) => {
            const selected = band === choice.id;
            return (
              <View key={choice.id} className="px-1 pb-2">
                <Pressable
                  className={`min-h-[44px] justify-center rounded-full px-4 active:bg-bg-overlay ${
                    selected ? 'bg-accent' : 'bg-bg-raised'
                  }`}
                  onPress={() => setBand(selected ? null : choice.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  accessibilityLabel={choice.label}
                  accessibilityHint={selected ? 'Shows every theme again' : undefined}
                >
                  {/* The same filled-chip pair as the sleep-timer chips in the player: the
                      palette's accent with the background colour as the text, which clears 4.5:1
                      at this size where white-on-accent would not (design §3). */}
                  <Secondary className={selected ? 'text-bg-base' : undefined}>
                    {choice.label}
                  </Secondary>
                </Pressable>
              </View>
            );
          })}
        </View>

        {band === null ? null : (
          <View className="mt-4">
            {found.length === 0 ? (
              <EmptyState message="Nothing that length yet. More tracks are on the way." />
            ) : (
              found.map((track) => (
                <TrackRow key={`${track.themeSlug}/${track.slug}`} track={track} />
              ))
            )}
          </View>
        )}
      </View>
    </Screen>
  );
}
