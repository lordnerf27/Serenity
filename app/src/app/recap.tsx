import Feather from '@expo/vector-icons/Feather';
import * as Sharing from 'expo-sharing';
import { useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, Text, View, type ViewInstance } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { BackButton } from '@/components/back-button';
import { PrimaryButton } from '@/components/button';
import { CatalogGate } from '@/components/catalog-gate';
import { ErrorState } from '@/components/error-state';
import { LoadingBlocks } from '@/components/loading-blocks';
import { Notice } from '@/components/notice';
import { ScreenScroll } from '@/components/screen';
import { Body, Caption, ScreenTitle, Secondary } from '@/components/text';
import type { Catalog } from '@/data/catalog';
import { useListening } from '@/listening/listening-context';
import {
  monthLabel,
  monthOf,
  monthRecap,
  monthsWithListening,
  nextMonth,
  parseMonthParam,
  previousMonth,
  sameMonth,
  type MonthKey,
  type MonthRecap,
} from '@/listening/recap';
import colors from '@/theme/colors';

/**
 * "Your month in calm" (MED-47): a month of listening on one card, which can be shared as an
 * image — to Instagram Stories or anywhere the phone's share sheet offers.
 *
 * The card is the image: what is shared is a snapshot of exactly the view on screen
 * (`react-native-view-shot`), handed to the share sheet as a PNG (`expo-sharing`). It is sized
 * 9:16, the shape of a story, so it fills one without cropping.
 *
 * Opens on this month, or on the month in the link (`/recap?month=2026-11`), and steps back
 * through the months that have listening in them.
 */
export default function RecapScreen() {
  const { month } = useLocalSearchParams<{ month?: string }>();

  return (
    <ScreenScroll>
      <BackButton />
      <ScreenTitle className="mt-6">Your month in calm</ScreenTitle>
      <View className="mt-6">
        <CatalogGate>
          {(catalog) => (
            <RecapContent
              catalog={catalog}
              initial={parseMonthParam(month) ?? monthOf(new Date())}
            />
          )}
        </CatalogGate>
      </View>
    </ScreenScroll>
  );
}

function RecapContent({ catalog, initial }: { catalog: Catalog; initial: MonthKey }) {
  const { plays, status, reload } = useListening();
  const [month, setMonth] = useState(initial);
  const [sharing, setSharing] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const cardRef = useRef<ViewInstance>(null);

  if (status === 'loading') return <LoadingBlocks />;
  if (status === 'error') {
    return <ErrorState message="Your listening history could not be loaded." onRetry={reload} />;
  }

  const recap = monthRecap(plays, catalog, month);
  const months = monthsWithListening(plays);
  const earliest = months[months.length - 1];
  const thisMonth = monthOf(new Date());
  const canGoBack =
    earliest !== undefined &&
    (month.year > earliest.year || (month.year === earliest.year && month.month > earliest.month));
  const canGoForward = !sameMonth(month, thisMonth);

  async function share() {
    setProblem(null);
    setSharing(true);
    try {
      if (!(await Sharing.isAvailableAsync())) {
        setProblem('Sharing is not available on this phone.');
        return;
      }
      const uri = await captureRef(cardRef, { format: 'png', quality: 1, result: 'tmpfile' });
      await Sharing.shareAsync(uri, {
        mimeType: 'image/png',
        UTI: 'public.png',
        dialogTitle: `My ${monthLabel(month)} in calm`,
      });
    } catch (reason: unknown) {
      console.warn('Could not share the recap', reason);
      setProblem('The card could not be shared. Try again.');
    } finally {
      setSharing(false);
    }
  }

  return (
    <>
      <View className="mb-4 flex-row items-center justify-between">
        <MonthStep
          direction="back"
          disabled={!canGoBack}
          onPress={() => setMonth(previousMonth(month))}
        />
        <Body>{monthLabel(month)}</Body>
        <MonthStep
          direction="forward"
          disabled={!canGoForward}
          onPress={() => setMonth(nextMonth(month))}
        />
      </View>

      {/* collapsable={false}: Android may otherwise flatten this view away, leaving nothing to capture. */}
      <View ref={cardRef} collapsable={false}>
        <RecapCard recap={recap} />
      </View>

      <View className="mt-6">
        {problem === null ? null : <Notice tone="error" message={problem} />}
        {recap.listens === 0 ? (
          <Secondary className="text-center">
            Nothing to share for {monthLabel(month)} yet.
          </Secondary>
        ) : (
          <PrimaryButton label="Share" busy={sharing} onPress={() => void share()} />
        )}
      </View>
    </>
  );
}

function MonthStep({
  direction,
  disabled,
  onPress,
}: {
  direction: 'back' | 'forward';
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      className={`h-11 w-11 items-center justify-center rounded-full active:bg-bg-raised ${
        disabled ? 'opacity-30' : ''
      }`}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={direction === 'back' ? 'Previous month' : 'Next month'}
      accessibilityState={{ disabled }}
    >
      <Feather
        name={direction === 'back' ? 'chevron-left' : 'chevron-right'}
        size={22}
        color={colors.text.primary}
      />
    </Pressable>
  );
}

/** The card itself — everything inside it is what the shared image shows. */
function RecapCard({ recap }: { recap: MonthRecap }) {
  const change = recap.minutes - recap.minutesLastMonth;

  return (
    <View
      className="w-full justify-between overflow-hidden rounded-3xl bg-bg-raised p-7"
      // A story is 9:16. Set as a style rather than a class: an arbitrary aspect class is not one
      // this NativeWind version is verified to compile.
      style={{ aspectRatio: 9 / 16 }}
      accessible
      accessibilityLabel={spokenRecap(recap)}
    >
      {/* The lamp glow from the app icon, so the card reads as the same product. */}
      <View
        className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full"
        style={{ backgroundColor: colors.warm.DEFAULT, opacity: 0.12 }}
      />

      <View>
        <Caption className="uppercase tracking-widest text-accent-soft">My month in calm</Caption>
        <Secondary className="mt-1 text-text-primary">{monthLabel(recap.month)}</Secondary>
      </View>

      <View>
        <Text className="font-heading-bold text-[72px] leading-[80px] text-warm-soft">
          {recap.minutes}
        </Text>
        <Body>minutes of calm</Body>
        {recap.minutesLastMonth > 0 && change !== 0 ? (
          <Caption className="mt-1">
            {change > 0 ? `${change} more` : `${-change} fewer`} than last month
          </Caption>
        ) : null}
      </View>

      <View className="gap-4">
        <Fact label="Days I showed up" value={String(recap.daysListened)} />
        <Fact label="Longest streak" value={dayCount(recap.longestStreak)} />
        {recap.topTheme === null ? null : <Fact label="Top theme" value={recap.topTheme.title} />}
        {recap.topTrack === null ? null : <Fact label="On repeat" value={recap.topTrack.title} />}
        {recap.moodCheckIns === 0 ? null : (
          <Fact
            label="Felt better after"
            value={`${recap.moodBetter} of ${recap.moodCheckIns} sessions`}
          />
        )}
      </View>

      <Caption className="text-text-muted">Serenity</Caption>
    </View>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-baseline justify-between gap-4">
      <Secondary>{label}</Secondary>
      <Body className="flex-shrink text-right" numberOfLines={1}>
        {value}
      </Body>
    </View>
  );
}

function dayCount(days: number): string {
  return days === 1 ? '1 day' : `${days} days`;
}

/** The card in one sentence for a screen reader, which cannot see the layout. */
function spokenRecap(recap: MonthRecap): string {
  const parts = [
    `${monthLabel(recap.month)}: ${recap.minutes} minutes of calm`,
    `${recap.daysListened} days`,
    `longest streak ${dayCount(recap.longestStreak)}`,
  ];
  if (recap.topTheme !== null) parts.push(`top theme ${recap.topTheme.title}`);
  if (recap.topTrack !== null) parts.push(`on repeat, ${recap.topTrack.title}`);
  if (recap.moodCheckIns > 0) {
    parts.push(`felt better after ${recap.moodBetter} of ${recap.moodCheckIns} sessions`);
  }
  return `${parts.join(', ')}.`;
}
