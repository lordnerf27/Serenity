import { useRouter } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { SecondaryButton } from '@/components/button';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { TrackTile } from '@/components/track-tile';
import { freeTracks, tracksInTheme, type Track } from '@/data/catalog';
import { greeting } from '@/lib/format';
import { greetingName } from '@/profile/display-name';
import { useProfile } from '@/profile/profile-context';
import { useOnboarding } from '@/onboarding/onboarding-context';
import { themeForPersona } from '@/onboarding/personas';

/**
 * Home.
 *
 * "Picked for you" follows the onboarding answer (design §2). It only appears when the matching
 * theme actually has tracks — four of the five themes are waiting on their scripts (MED-54 to
 * MED-57), and a heading over an empty row would be worse than no heading. For the same reason
 * the section below it is skipped when it would repeat the same theme.
 *
 * The wireframe also shows a streak and "Continue listening". Both need listening history
 * (MED-38), so they are built with it rather than mocked here.
 */
export default function Home() {
  const router = useRouter();
  const { answers } = useOnboarding();
  const { displayName } = useProfile();
  const name = greetingName(displayName);
  const picked = themeForPersona(answers?.persona ?? null);
  const pickedTracks = picked === undefined ? [] : tracksInTheme(picked.slug);

  const free = freeTracks();
  const stressRelief = tracksInTheme('stress-relief');

  return (
    <Screen title={name === null ? greeting() : `${greeting()}, ${name}`}>
      {picked === undefined || pickedTracks.length === 0 ? null : (
        <Section title={`Picked for you · ${picked.title}`}>
          <CoverRow tracks={pickedTracks} />
        </Section>
      )}

      <Section title="Need a minute?">
        <SecondaryButton label="Breathe" onPress={() => router.push('/breathe')} />
      </Section>

      <Section title="Free to try">
        <CoverRow tracks={free} />
      </Section>

      {picked?.slug === 'stress-relief' ? null : (
        <Section title="Stress Relief">
          <CoverRow tracks={stressRelief} />
        </Section>
      )}
    </Screen>
  );
}

/**
 * A side-scrolling row of covers — the shape every section on this screen uses. Named for the
 * shape to keep it clear of `components/track-row.tsx`, which is a list row on a theme page.
 */
function CoverRow({ tracks }: { tracks: Track[] }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View className="flex-row gap-3">
        {tracks.map((track) => (
          <TrackTile key={`${track.themeSlug}/${track.slug}`} track={track} />
        ))}
      </View>
    </ScrollView>
  );
}
