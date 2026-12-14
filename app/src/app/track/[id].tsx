import Feather from '@expo/vector-icons/Feather';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { PrimaryButton, SecondaryButton } from '@/components/button';
import { CatalogGate } from '@/components/catalog-gate';
import { Cover } from '@/components/cover';
import { Notice } from '@/components/notice';
import { ScreenScroll } from '@/components/screen';
import { Body, Caption, ScreenTitle, Secondary } from '@/components/text';
import { findTheme, findTrack, type Catalog, type Track } from '@/data/catalog';
import { useFavourites } from '@/favourites/favourites-context';
import { formatClock, formatDuration } from '@/lib/format';
import { useListening } from '@/listening/listening-context';
import { usePlayer } from '@/player/player-context';
import { useOpenTrack } from '@/player/use-open-track';
import colors from '@/theme/colors';

/**
 * Track detail (design §2, MED-37): the cover, length, description, where you are in it, play,
 * and favourite. What tapping a meditation in a list opens.
 *
 * The play button says what it will do — "Play", "Resume from 4:12" or "Play again" — using the
 * same rule the player itself resumes by, so the label and the result cannot disagree. If this is
 * the track already playing, it opens the player rather than starting it over.
 */
export default function TrackScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <ScreenScroll>
      <BackButton />
      <View className="mt-4">
        <CatalogGate>{(catalog) => <TrackContent catalog={catalog} id={id} />}</CatalogGate>
      </View>
    </ScreenScroll>
  );
}

function TrackContent({ catalog, id }: { catalog: Catalog; id: string }) {
  const track = findTrack(catalog, id);

  if (track === undefined) {
    return (
      <>
        <ScreenTitle>Not found</ScreenTitle>
        <Secondary className="mt-2">That track is not in the catalog any more.</Secondary>
      </>
    );
  }
  return <TrackDetail catalog={catalog} track={track} />;
}

function TrackDetail({ catalog, track }: { catalog: Catalog; track: Track }) {
  const router = useRouter();
  const openTrack = useOpenTrack();
  const { track: current } = usePlayer();
  const { plays, progressFor, resumeFrom } = useListening();
  const { isFavourite, toggle } = useFavourites();
  const [favouriteError, setFavouriteError] = useState<string | null>(null);

  const theme = findTheme(catalog, track.themeSlug);
  const progress = progressFor(track.id);
  const resumeAt = resumeFrom(track.id, track.durationSeconds);
  const listens = plays.filter((play) => play.trackId === track.id).length;
  const favourite = isFavourite(track.id);
  const isCurrent = current?.id === track.id;

  const playLabel = isCurrent
    ? 'Open the player'
    : resumeAt > 0
      ? `Resume from ${formatClock(resumeAt)}`
      : progress === 'finished'
        ? 'Play again'
        : 'Play';

  return (
    <>
      <View className="items-center">
        <Cover themeSlug={track.themeSlug} label={track.title} className="h-56 w-56 rounded-3xl" />
      </View>

      <View className="mt-6">
        <ScreenTitle accessibilityRole="header">{track.title}</ScreenTitle>
        {theme === undefined ? null : (
          <Link href={{ pathname: '/theme/[slug]', params: { slug: theme.slug } }} asChild>
            <Secondary
              className="mt-1 self-start py-1 text-accent-soft"
              accessibilityRole="link"
              accessibilityHint="Opens the theme"
            >
              {theme.title}
            </Secondary>
          </Link>
        )}
      </View>

      <View className="mt-3 flex-row flex-wrap items-center gap-2">
        <Pill icon="clock" label={formatDuration(track.durationSeconds)} />
        {track.premium ? null : <Pill label="Free" accent />}
        {progress === 'finished' ? <Pill icon="check" label="Finished" /> : null}
        {progress === 'started' && resumeAt > 0 ? (
          <Pill label={`Stopped at ${formatClock(resumeAt)}`} />
        ) : null}
      </View>

      {track.description === null ? null : <Body className="mt-5">{track.description}</Body>}

      <View className="mt-8 gap-3">
        <PrimaryButton
          label={playLabel}
          onPress={() => (isCurrent ? router.push('/player') : openTrack(track))}
        />
        {favouriteError === null ? null : <Notice tone="error" message={favouriteError} />}
        <SecondaryButton
          label={favourite ? 'Remove from favourites' : 'Add to favourites'}
          onPress={() => {
            setFavouriteError(null);
            void toggle(track.id).then(setFavouriteError);
          }}
        />
      </View>

      <Caption className="mt-6 text-center">
        {listens === 0
          ? 'You have not listened to this one yet.'
          : `You have listened ${listens === 1 ? 'once' : `${listens} times`}.`}
      </Caption>
    </>
  );
}

function Pill({
  label,
  icon,
  accent = false,
}: {
  label: string;
  icon?: 'clock' | 'check';
  accent?: boolean;
}) {
  return (
    <View className="flex-row items-center gap-1.5 rounded-full bg-bg-raised px-3 py-1.5">
      {icon === undefined ? null : (
        <Feather
          name={icon}
          size={13}
          color={accent ? colors.accent.soft : colors.text.secondary}
        />
      )}
      <Caption className={accent ? 'text-accent-soft' : undefined}>{label}</Caption>
    </View>
  );
}
