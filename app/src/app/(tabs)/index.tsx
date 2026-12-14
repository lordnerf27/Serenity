import { useRouter } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { SecondaryButton } from '@/components/button';
import { CatalogGate } from '@/components/catalog-gate';
import { ContinueCard } from '@/components/continue-card';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { Secondary } from '@/components/text';
import { TrackTile } from '@/components/track-tile';
import { freeTracks, tracksInTheme, type Catalog, type Track } from '@/data/catalog';
import { greeting } from '@/lib/format';
import { continueListening } from '@/listening/library';
import { useListening } from '@/listening/listening-context';
import { streakDays } from '@/listening/stats';
import { greetingName } from '@/profile/display-name';
import { useProfile } from '@/profile/profile-context';
import { useOnboarding } from '@/onboarding/onboarding-context';
import { themeForPersona } from '@/onboarding/personas';

/**
 * Home (design §2): the streak, "Continue listening", the theme picked by the onboarding answer,
 * a way into Breathe, and the free tracks.
 *
 * "Continue listening" and the streak only appear once there is history behind them, rather than
 * as an empty card and a zero on someone's first visit. The wireframe's "New this week" row waits
 * for there to be new tracks in a week.
 */
export default function Home() {
  const { displayName } = useProfile();
  const name = greetingName(displayName);

  return (
    <Screen title={name === null ? greeting() : `${greeting()}, ${name}`}>
      <CatalogGate>{(catalog) => <HomeContent catalog={catalog} />}</CatalogGate>
    </Screen>
  );
}

function HomeContent({ catalog }: { catalog: Catalog }) {
  const router = useRouter();
  const { answers } = useOnboarding();
  const { plays } = useListening();

  const streak = streakDays(plays, new Date());
  const resumable = continueListening(plays, catalog);
  const picked = themeForPersona(catalog, answers?.persona ?? null);
  const pickedTracks = picked === undefined ? [] : tracksInTheme(catalog, picked.slug);

  return (
    <>
      {streak > 0 ? (
        <Secondary className="-mt-2 mb-6" accessibilityLabel={`${streak}-day streak`}>
          🔥 {streak}-day streak
        </Secondary>
      ) : null}

      {resumable.length === 0 ? null : (
        <Section title="Continue listening">
          <View className="gap-3">
            {resumable.map((item) => (
              <ContinueCard key={item.track.id} item={item} />
            ))}
          </View>
        </Section>
      )}

      {picked === undefined || pickedTracks.length === 0 ? null : (
        <Section title={`Picked for you · ${picked.title}`}>
          <CoverRow tracks={pickedTracks} />
        </Section>
      )}

      <Section title="Need a minute?">
        <SecondaryButton label="Breathe" onPress={() => router.push('/breathe')} />
      </Section>

      <Section title="Free to try">
        <CoverRow tracks={freeTracks(catalog)} />
      </Section>
    </>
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
          <TrackTile key={track.id} track={track} />
        ))}
      </View>
    </ScrollView>
  );
}
