import { Text, View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { CatalogGate } from '@/components/catalog-gate';
import { ErrorState } from '@/components/error-state';
import { LoadingBlocks } from '@/components/loading-blocks';
import { ScreenScroll } from '@/components/screen';
import { Section } from '@/components/section';
import { Body, Caption, ScreenTitle, Secondary } from '@/components/text';
import { WeekChart } from '@/components/week-chart';
import { findTheme, type Catalog } from '@/data/catalog';
import { useListening } from '@/listening/listening-context';
import {
  mostPlayed,
  progressByTheme,
  streakDays,
  thisWeek,
  topThemes,
  totalMinutes,
} from '@/listening/stats';
import { moodOption, moodTrend, nearestMood, type MoodTrend } from '@/mood/moods';

/**
 * Stats (MED-40): total minutes, streak, this week, how listening changes your mood (MED-41), top
 * themes, most played, and how far through each theme you are. All worked out on the phone from your listening history.
 */
export default function StatsScreen() {
  return (
    <ScreenScroll>
      <BackButton />
      <ScreenTitle className="mt-6">Stats</ScreenTitle>
      <View className="mt-6">
        <CatalogGate>{(catalog) => <StatsContent catalog={catalog} />}</CatalogGate>
      </View>
    </ScreenScroll>
  );
}

function StatsContent({ catalog }: { catalog: Catalog }) {
  const { plays, status, reload } = useListening();

  if (status === 'loading') return <LoadingBlocks />;
  if (status === 'error') {
    return <ErrorState message="Your listening history could not be loaded." onRetry={reload} />;
  }

  const now = new Date();
  const top = topThemes(plays, catalog);
  const most = mostPlayed(plays, catalog);

  return (
    <>
      <View className="mb-8 flex-row gap-3">
        <Figure value={String(totalMinutes(plays))} label="minutes listened" />
        <Figure value={String(streakDays(plays, now))} label="day streak" />
        <Figure value={String(plays.length)} label="listens" />
      </View>

      <View className="mb-8">
        <WeekChart days={thisWeek(plays, now)} />
      </View>

      <Section title="Mood">
        <MoodSummary trend={moodTrend(plays)} />
      </Section>

      <Section title="Top themes">
        {top.length === 0 ? (
          <Secondary>Listen for a minute or more and your top themes will show here.</Secondary>
        ) : (
          top.map(({ theme, minutes }) => (
            <Line key={theme.id} label={theme.title} value={`${minutes} min`} />
          ))
        )}
      </Section>

      <Section title="Most played">
        {most.length === 0 ? (
          <Secondary>The tracks you come back to will show here.</Secondary>
        ) : (
          most.map(({ track, listens }) => (
            <Line
              key={track.id}
              label={[track.title, findTheme(catalog, track.themeSlug)?.title]
                .filter(Boolean)
                .join(' · ')}
              value={listens === 1 ? '1 listen' : `${listens} listens`}
            />
          ))
        )}
      </Section>

      <Section title="Progress by theme">
        {progressByTheme(plays, catalog).map(({ theme, finished, total }) => (
          <View key={theme.id} className="mb-4">
            <View className="flex-row justify-between">
              <Body>{theme.title}</Body>
              <Secondary>
                {finished}/{total}
              </Secondary>
            </View>
            <View className="mt-2 h-1.5 overflow-hidden rounded-full bg-bg-raised">
              <View
                className="h-1.5 bg-accent"
                style={{ width: `${total === 0 ? 0 : Math.round((finished / total) * 100)}%` }}
              />
            </View>
          </View>
        ))}
      </Section>
    </>
  );
}

/** How the before-and-after check-ins compare, in words first and faces second. */
function MoodSummary({ trend }: { trend: MoodTrend | null }) {
  if (trend === null) {
    return (
      <Secondary>
        Answer the check-in before and after a meditation, and you will see here how listening
        changes how you feel.
      </Secondary>
    );
  }

  const before = moodOption(nearestMood(trend.averageBefore));
  const after = moodOption(nearestMood(trend.averageAfter));
  const sessions = trend.checkIns === 1 ? '1 check-in' : `${trend.checkIns} check-ins`;

  return (
    <View>
      <Body>
        You felt better after {trend.better} of {sessions}
        {trend.same > 0 ? `, and the same after ${trend.same}` : ''}.
      </Body>
      <View
        className="mt-3 flex-row items-center gap-3 rounded-2xl bg-bg-raised px-4 py-3"
        accessible
        accessibilityLabel={`On average, before: ${before.label}. After: ${after.label}.`}
      >
        <Secondary>On average</Secondary>
        <Text className="text-[24px] leading-[32px]">{before.emoji}</Text>
        <Secondary>→</Secondary>
        <Text className="text-[24px] leading-[32px]">{after.emoji}</Text>
        <Caption>
          {trend.averageBefore} → {trend.averageAfter} of 5
        </Caption>
      </View>
    </View>
  );
}

function Figure({ value, label }: { value: string; label: string }) {
  return (
    <View
      className="flex-1 rounded-2xl bg-bg-raised p-4"
      accessible
      accessibilityLabel={`${value} ${label}`}
    >
      <ScreenTitle>{value}</ScreenTitle>
      <Caption className="mt-1">{label}</Caption>
    </View>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-center justify-between py-2">
      <Body className="flex-1 pr-3" numberOfLines={1}>
        {label}
      </Body>
      <Secondary>{value}</Secondary>
    </View>
  );
}
