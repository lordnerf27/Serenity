import { ScrollView, View } from 'react-native';

import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { TrackTile } from '@/components/track-tile';
import { freeTracks, tracksInTheme } from '@/data/catalog';
import { greeting } from '@/lib/format';

/**
 * Home.
 *
 * The wireframe in docs/design/README.md §2 also shows a streak, "Continue listening", "Picked
 * for you" and a quick-breathe row. Each needs something that does not exist yet — listening
 * history (MED-38), the onboarding answer (MED-34) and the Breathe screen — so they are built
 * with those tasks rather than mocked here.
 */
export default function Home() {
  const free = freeTracks();
  const stressRelief = tracksInTheme('stress-relief');

  return (
    <Screen title={greeting()}>
      <Section title="Free to try">
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View className="flex-row gap-3">
            {free.map((track) => (
              <TrackTile key={`${track.themeSlug}/${track.slug}`} track={track} />
            ))}
          </View>
        </ScrollView>
      </Section>

      <Section title="Stress Relief">
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View className="flex-row gap-3">
            {stressRelief.map((track) => (
              <TrackTile key={`${track.themeSlug}/${track.slug}`} track={track} />
            ))}
          </View>
        </ScrollView>
      </Section>
    </Screen>
  );
}
