import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PrimaryButton, SecondaryButton, TextButton } from '@/components/button';
import { MoodPicker } from '@/components/mood-picker';
import { Caption, ScreenTitle, Secondary } from '@/components/text';
import { findTrack, nextInTheme, type Track } from '@/data/catalog';
import { useCatalog } from '@/data/catalog-context';
import { useListening } from '@/listening/listening-context';
import { latestPlayByTrack } from '@/listening/plays';
import { streakDays } from '@/listening/stats';
import { moodOption, type Mood } from '@/mood/moods';
import { useOpenTrack } from '@/player/use-open-track';

/**
 * After a meditation ends (MED-41, design §2): first "How are you feeling now?", then the
 * completion card — minutes, streak, and the mood change when both answers were given.
 *
 * Opened by the completion watcher in the root layout whenever a meditation plays to its end,
 * wherever the person is in the app. The "after" answer is saved on the listen that just ended,
 * through the recorder that has been saving it all along.
 */
export default function CompleteScreen() {
  const { track: trackId } = useLocalSearchParams<{ track: string }>();
  const { catalog } = useCatalog();

  const track = typeof trackId === 'string' ? findTrack(catalog, trackId) : undefined;
  if (track === undefined) return <Redirect href="/" />;
  return <Completion track={track} />;
}

function Completion({ track }: { track: Track }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { catalog } = useCatalog();
  const { plays, recorder } = useListening();
  const openTrack = useOpenTrack();

  const [step, setStep] = useState<'mood' | 'summary'>('mood');
  const [moodAfter, setMoodAfter] = useState<Mood | null>(null);

  const listen = useMemo(() => latestPlayByTrack(plays).get(track.id), [plays, track.id]);
  const next = nextInTheme(catalog, track);

  function answer(mood: Mood | null) {
    if (mood !== null) {
      setMoodAfter(mood);
      recorder?.recordMoodAfter(mood);
    }
    setStep('summary');
  }

  function playNext(upNext: Track) {
    router.back();
    openTrack(upNext);
  }

  const frame = {
    paddingTop: insets.top,
    paddingBottom: insets.bottom + 24,
  };

  if (step === 'mood') {
    return (
      <View className="flex-1 justify-center bg-bg-base px-5" style={frame}>
        <ScreenTitle className="text-center" accessibilityRole="header">
          How are you feeling now?
        </ScreenTitle>
        <Secondary className="mb-10 mt-2 text-center">After {track.title}</Secondary>
        <MoodPicker onPick={answer} />
        <View className="mt-10 items-center">
          <TextButton label="Skip" onPress={() => answer(null)} />
        </View>
      </View>
    );
  }

  const minutes = Math.floor((listen?.secondsListened ?? 0) / 60);
  const streak = streakDays(plays, new Date());
  const before = listen?.moodBefore ?? null;

  return (
    <View className="flex-1 justify-center bg-bg-base px-5" style={frame}>
      <ScreenTitle className="text-center" accessibilityRole="header">
        Nicely done.
      </ScreenTitle>

      <View className="mt-8 flex-row justify-center gap-3">
        <Figure
          value={minutes === 0 ? '<1' : String(minutes)}
          label={minutes === 1 ? 'minute' : 'minutes'}
          spoken={
            minutes === 0 ? 'Under a minute' : `${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`
          }
        />
        <Figure value={String(streak)} label="day streak" spoken={`${streak} day streak`} warm />
      </View>

      {before !== null && moodAfter !== null ? (
        <MoodChange before={before} after={moodAfter} />
      ) : null}

      <View className="mt-10 gap-3">
        {next === undefined ? null : (
          <SecondaryButton label={`Next: ${next.title}`} onPress={() => playNext(next)} />
        )}
        <PrimaryButton label="Done" onPress={() => router.back()} />
      </View>
    </View>
  );
}

/** One number on the completion card. Streak is in the warm "you did it" tone (design §3). */
function Figure({
  value,
  label,
  spoken,
  warm = false,
}: {
  value: string;
  label: string;
  spoken: string;
  warm?: boolean;
}) {
  return (
    <View
      className="min-w-[120px] items-center rounded-2xl bg-bg-raised px-5 py-4"
      accessible
      accessibilityLabel={spoken}
    >
      <ScreenTitle className={warm ? 'text-warm' : undefined}>{value}</ScreenTitle>
      <Caption className="mt-1">{label}</Caption>
    </View>
  );
}

/** "Before 😔 → After 🙂", read out as words. */
function MoodChange({ before, after }: { before: Mood; after: Mood }) {
  const from = moodOption(before);
  const to = moodOption(after);

  return (
    <View
      className="mt-6 flex-row items-center justify-center gap-3 rounded-2xl bg-bg-raised px-5 py-4"
      accessible
      accessibilityLabel={`Before: ${from.label}. After: ${to.label}.`}
    >
      <Secondary>Before</Secondary>
      <Text className="text-[28px] leading-[36px]">{from.emoji}</Text>
      <Secondary>→</Secondary>
      <Secondary>After</Secondary>
      <Text className="text-[28px] leading-[36px]">{to.emoji}</Text>
    </View>
  );
}
