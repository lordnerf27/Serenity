import Feather from '@expo/vector-icons/Feather';
import { Pressable, View } from 'react-native';

import { CatalogGate } from '@/components/catalog-gate';
import { EmptyState } from '@/components/empty-state';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { Caption, Secondary } from '@/components/text';
import { TrackRow } from '@/components/track-row';
import { sleepSounds, windDowns, type Catalog, type Track } from '@/data/catalog';
import { usePlayer } from '@/player/player-context';
import { SLEEP_SOUND_DEFAULT_TIMER } from '@/player/player-math';
import { useOpenTrack } from '@/player/use-open-track';
import colors from '@/theme/colors';

/**
 * Sleep (design §2): sounds to fall asleep to, which loop until the sleep timer ends (30 minutes
 * unless you pick another), and the longest meditations as wind-downs.
 *
 * The sounds are placeholders until MED-62 records them (D35); every one plays the labelled
 * stand-in audio meanwhile.
 */
export default function Sleep() {
  return (
    <Screen title="Sleep">
      <CatalogGate>{(catalog) => <SleepContent catalog={catalog} />}</CatalogGate>
    </Screen>
  );
}

function SleepContent({ catalog }: { catalog: Catalog }) {
  const sounds = sleepSounds(catalog);
  const longer = windDowns(catalog);

  return (
    <>
      <Section title="Sounds to fall asleep to">
        <Caption className="-mt-1 mb-3">
          They loop until the sleep timer ends — {SLEEP_SOUND_DEFAULT_TIMER} minutes unless you pick
          another.
        </Caption>
        {sounds.length === 0 ? (
          <EmptyState message="Sleep sounds will appear here." />
        ) : (
          // Two to a row, in half-width cells, for the same reason as the Explore grid: the
          // columns stay exactly half and cannot reflow on a narrow phone.
          <View className="-mx-1.5 flex-row flex-wrap">
            {sounds.map((sound) => (
              <View key={sound.id} className="w-1/2 px-1.5 pb-3">
                <SoundTile sound={sound} />
              </View>
            ))}
          </View>
        )}
      </Section>

      <Section title="Longer wind-downs">
        {longer.length === 0 ? (
          <EmptyState message="The longer meditations will appear here." />
        ) : (
          longer.map((track) => <TrackRow key={track.id} track={track} showTheme />)
        )}
      </Section>
    </>
  );
}

function SoundTile({ sound }: { sound: Track }) {
  const openTrack = useOpenTrack();
  const { track: current, playing } = usePlayer();
  const isPlaying = current?.id === sound.id && playing;

  return (
    <Pressable
      className="min-h-[72px] flex-row items-center gap-3 rounded-2xl bg-bg-raised px-4 active:bg-bg-overlay"
      accessibilityRole="button"
      accessibilityState={{ selected: isPlaying }}
      accessibilityLabel={sound.title}
      onPress={() => openTrack(sound)}
    >
      <Feather
        name={isPlaying ? 'volume-2' : 'moon'}
        size={18}
        color={isPlaying ? colors.warm.DEFAULT : colors.accent.soft}
      />
      <Secondary
        className={`flex-1 ${isPlaying ? 'text-warm' : 'text-text-primary'}`}
        numberOfLines={2}
      >
        {sound.title}
      </Secondary>
    </Pressable>
  );
}
