import Feather from '@expo/vector-icons/Feather';
import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TextButton } from '@/components/button';
import { Cover } from '@/components/cover';
import { Scrubber } from '@/components/scrubber';
import { Body, Caption, ScreenTitle, Secondary } from '@/components/text';
import { findTheme } from '@/data/catalog';
import { useCatalog } from '@/data/catalog-context';
import { useFavourites } from '@/favourites/favourites-context';
import { formatClock } from '@/lib/format';
import { usePlayer } from '@/player/player-context';
import {
  remainingSeconds,
  SKIP_SECONDS,
  SLEEP_TIMER_MINUTES,
  sleepTimerLabel,
  type SleepTimer,
} from '@/player/player-math';
import colors from '@/theme/colors';

/**
 * The full-screen player (design §2).
 *
 * Opened as a modal from the mini-player or from any track row, and dismissed with ⌄ — which
 * leaves the audio playing and the mini-player showing, rather than stopping it.
 *
 * A sleep sound loops (design §2, Sleep), so it gets no scrubber, no ±15 s and no "end of track"
 * timer — none of them mean anything for a loop, and leaving the scrubber out also keeps the loop
 * from being dragged backwards, which the sleep timer reads as a lap (`lapsAfter`).
 *
 * The mood check-ins sit either side of it (MED-41): `check-in` before a meditation starts, and
 * `complete` when it ends, opened by the root layout's completion watcher.
 */
export default function PlayerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [timerOpen, setTimerOpen] = useState(false);
  const [favouriteError, setFavouriteError] = useState<string | null>(null);
  const { catalog } = useCatalog();
  const { isFavourite, toggle } = useFavourites();
  const {
    track,
    isSample,
    playing,
    busy,
    error,
    positionSeconds,
    durationSeconds,
    sleepTimer,
    openTrack,
    togglePlay,
    seekTo,
    skip,
    setSleepTimer,
  } = usePlayer();

  // Reachable by opening /player directly — a shared link, or a reminder notification (MED-43).
  if (track === null) {
    return <Redirect href="/" />;
  }

  const theme = findTheme(catalog, track.themeSlug);
  const isLoop = track.kind === 'sleep';
  const favourite = isFavourite(track.id);

  return (
    // Laid out as a fixed screen — `flexGrow` keeps the controls pinned to the bottom — but it
    // scrolls rather than clipping on a small phone or at a large text size (design §3).
    <ScrollView
      className="flex-1 bg-bg-base"
      contentContainerStyle={{
        flexGrow: 1,
        paddingHorizontal: 20,
        paddingTop: insets.top + 8,
        paddingBottom: insets.bottom + 24,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View className="flex-row items-center justify-between">
        <Pressable
          className="-ml-3 h-11 w-11 items-center justify-center rounded-full active:bg-bg-overlay"
          accessibilityRole="button"
          accessibilityLabel="Shrink the player, keep playing"
          onPress={() => router.back()}
        >
          <Feather name="chevron-down" size={26} color={colors.text.primary} />
        </Pressable>
        <Pressable
          className="-mr-3 h-11 w-11 items-center justify-center rounded-full active:bg-bg-overlay"
          accessibilityRole="button"
          accessibilityState={{ selected: favourite }}
          accessibilityLabel={favourite ? 'Remove from favourites' : 'Add to favourites'}
          onPress={() => {
            setFavouriteError(null);
            void toggle(track.id).then(setFavouriteError);
          }}
        >
          {/* Feather has no filled heart, so a favourite is the warm "this is yours" tone instead. */}
          <Feather
            name="heart"
            size={24}
            color={favourite ? colors.warm.DEFAULT : colors.text.secondary}
          />
        </Pressable>
      </View>

      <View className="mt-4 items-center">
        <Cover themeSlug={track.themeSlug} label={track.title} className="h-64 w-64 rounded-3xl" />
      </View>

      <View className="mt-8 items-center">
        <ScreenTitle className="text-center">{track.title}</ScreenTitle>
        {theme ? <Secondary className="mt-1">{theme.title}</Secondary> : null}
      </View>

      {isSample ? (
        <View className="mt-4 rounded-2xl bg-bg-raised px-4 py-3">
          <Caption className="text-warm-soft">
            Sample audio. This track has not been recorded yet — what you are hearing is a stand-in,
            so the player can be tried out.
          </Caption>
        </View>
      ) : null}

      {favouriteError !== null ? (
        <View className="mt-4 rounded-2xl bg-bg-raised px-4 py-3">
          <Caption className="text-warm-soft">{favouriteError}</Caption>
        </View>
      ) : null}

      {error !== null ? (
        // The audio module's own message is for developers (design §2: never a code), so it is
        // logged rather than shown; the person gets what to do about it.
        <View
          className="mt-4 rounded-2xl bg-bg-raised px-4 py-3"
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
        >
          <Caption className="text-warm-soft">
            This track could not be played. Check your connection, then try again.
          </Caption>
          <View className="mt-1 self-start">
            <TextButton label="Try again" onPress={() => openTrack(track)} />
          </View>
        </View>
      ) : null}

      <View className="mt-auto">
        {isLoop ? null : (
          <>
            <Scrubber
              positionSeconds={positionSeconds}
              durationSeconds={durationSeconds}
              onSeek={seekTo}
            />
            <View className="flex-row justify-between">
              <Caption>{formatClock(positionSeconds)}</Caption>
              <Caption>-{formatClock(remainingSeconds(positionSeconds, durationSeconds))}</Caption>
            </View>
          </>
        )}

        <View className="mt-6 flex-row items-center justify-center gap-10">
          {isLoop ? null : (
            <SkipButton seconds={-SKIP_SECONDS} onPress={() => skip(-SKIP_SECONDS)} />
          )}
          <Pressable
            className="h-20 w-20 items-center justify-center rounded-full bg-accent active:bg-accent-strong"
            accessibilityRole="button"
            accessibilityLabel={playing ? 'Pause' : 'Play'}
            onPress={togglePlay}
          >
            {busy ? (
              <ActivityIndicator color={colors.bg.base} size="large" />
            ) : (
              <Feather name={playing ? 'pause' : 'play'} size={32} color={colors.bg.base} />
            )}
          </Pressable>
          {isLoop ? null : <SkipButton seconds={SKIP_SECONDS} onPress={() => skip(SKIP_SECONDS)} />}
        </View>

        <View className="mt-8">
          <Pressable
            className="flex-row items-center gap-2 self-start rounded-full px-1 py-2 active:bg-bg-overlay"
            accessibilityRole="button"
            accessibilityState={{ expanded: timerOpen }}
            accessibilityLabel={`Sleep timer: ${sleepTimerLabel(sleepTimer)}`}
            onPress={() => setTimerOpen((open) => !open)}
          >
            <Feather name="moon" size={16} color={colors.text.secondary} />
            <Secondary>Sleep timer: {sleepTimerLabel(sleepTimer)}</Secondary>
          </Pressable>

          {timerOpen ? (
            <View className="mt-2 flex-row flex-wrap gap-2">
              <TimerChip label="Off" timer={null} current={sleepTimer} onPick={setSleepTimer} />
              {SLEEP_TIMER_MINUTES.map((minutes) => (
                <TimerChip
                  key={minutes}
                  label={`${minutes} min`}
                  timer={minutes}
                  current={sleepTimer}
                  onPick={setSleepTimer}
                />
              ))}
              {isLoop ? null : (
                <TimerChip
                  label="End of track"
                  timer="end-of-track"
                  current={sleepTimer}
                  onPick={setSleepTimer}
                />
              )}
            </View>
          ) : null}
        </View>
      </View>
    </ScrollView>
  );
}

function SkipButton({ seconds, onPress }: { seconds: number; onPress: () => void }) {
  const forward = seconds > 0;

  return (
    <Pressable
      className="h-14 w-14 items-center justify-center rounded-full active:bg-bg-overlay"
      accessibilityRole="button"
      accessibilityLabel={
        forward ? `Skip forward ${seconds} seconds` : `Skip back ${Math.abs(seconds)} seconds`
      }
      onPress={onPress}
    >
      <Feather name={forward ? 'rotate-cw' : 'rotate-ccw'} size={24} color={colors.text.primary} />
      <Caption className="mt-0.5">{Math.abs(seconds)}</Caption>
    </Pressable>
  );
}

function TimerChip({
  label,
  timer,
  current,
  onPick,
}: {
  label: string;
  timer: SleepTimer;
  current: SleepTimer;
  onPick: (timer: SleepTimer) => void;
}) {
  const selected = current === timer;

  return (
    <Pressable
      className={`rounded-full px-4 py-2 ${selected ? 'bg-accent' : 'bg-bg-raised'}`}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={() => onPick(timer)}
    >
      <Body className={selected ? 'text-bg-base' : 'text-text-primary'}>{label}</Body>
    </Pressable>
  );
}
