import Feather from '@expo/vector-icons/Feather';
import { Pressable, View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { CatalogGate } from '@/components/catalog-gate';
import { EmptyState } from '@/components/empty-state';
import { ErrorState } from '@/components/error-state';
import { LoadingBlocks } from '@/components/loading-blocks';
import { ScreenScroll } from '@/components/screen';
import { Body, Caption, ScreenTitle } from '@/components/text';
import { findTheme, type Catalog } from '@/data/catalog';
import { useCatalog } from '@/data/catalog-context';
import { dayLabel, formatDuration } from '@/lib/format';
import { history, type HistoryEntry } from '@/listening/library';
import { useListening } from '@/listening/listening-context';
import { useOpenTrack } from '@/player/use-open-track';
import colors from '@/theme/colors';

/**
 * Every listen, newest first (MED-39): what, when, and how far you got. Tapping one plays that
 * track again — from where you stopped, if you did not finish it.
 */
export default function HistoryScreen() {
  return (
    <ScreenScroll>
      <BackButton />
      <ScreenTitle className="mt-6">History</ScreenTitle>
      <View className="mt-6">
        <CatalogGate>{(catalog) => <HistoryContent catalog={catalog} />}</CatalogGate>
      </View>
    </ScreenScroll>
  );
}

function HistoryContent({ catalog }: { catalog: Catalog }) {
  const { plays, status, reload } = useListening();

  if (status === 'loading') return <LoadingBlocks />;
  if (status === 'error') {
    return <ErrorState message="Your listening history could not be loaded." onRetry={reload} />;
  }

  const entries = history(plays, catalog);
  if (entries.length === 0) {
    return <EmptyState message="Nothing here yet. Every track you listen to will show up here." />;
  }

  return entries.map((entry) => <HistoryRow key={entry.play.id} entry={entry} />);
}

function HistoryRow({ entry }: { entry: HistoryEntry }) {
  const { catalog } = useCatalog();
  const openTrack = useOpenTrack();
  const { play, track } = entry;
  const theme = findTheme(catalog, track.themeSlug);
  const when = dayLabel(new Date(play.startedAt));
  const finished = play.completedAt !== null;
  // Under a minute reads as "1 min" from formatDuration, which would overstate a quick sample.
  const listened =
    play.secondsListened < 60 ? 'under a minute' : formatDuration(play.secondsListened);
  const outcome = finished ? 'Finished' : `Listened ${listened}`;

  return (
    <Pressable
      className="-mx-2 flex-row items-center gap-3 rounded-2xl px-2 py-3 active:bg-bg-raised"
      accessibilityRole="button"
      accessibilityLabel={`${track.title}${theme ? `, ${theme.title}` : ''}, ${when}, ${outcome}`}
      onPress={() => openTrack(track)}
    >
      <View className="w-5 items-center">
        {finished ? <Feather name="check" size={16} color={colors.accent.soft} /> : null}
      </View>
      <View className="flex-1">
        <Body numberOfLines={1}>{track.title}</Body>
        <Caption numberOfLines={1}>
          {theme ? `${theme.title} · ` : ''}
          {when}
        </Caption>
      </View>
      <Caption>{outcome}</Caption>
    </Pressable>
  );
}
