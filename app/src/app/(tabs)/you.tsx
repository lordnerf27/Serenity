import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { LoadingBlocks } from '@/components/loading-blocks';
import { ErrorState } from '@/components/error-state';
import { NavRow } from '@/components/nav-row';
import { Screen } from '@/components/screen';
import { Body, Secondary } from '@/components/text';
import { WeekChart } from '@/components/week-chart';
import { useListening } from '@/listening/listening-context';
import { streakDays, thisWeek, totalMinutes } from '@/listening/stats';
import { useProfile } from '@/profile/profile-context';

/**
 * You (design §2): your name, your streak and minutes, this week's chart, and the way to your
 * Favourites, History, Stats and Settings. Library and Stats live here rather than in tabs of
 * their own (D22).
 */
export default function You() {
  const router = useRouter();
  const { displayName } = useProfile();

  return (
    <Screen title="You">
      {displayName === null ? null : <Body className="-mt-2 mb-6">{displayName}</Body>}

      <ListeningSummary />

      <View className="mt-8 gap-3">
        <NavRow label="Favourites" onPress={() => router.push('/favourites')} />
        <NavRow label="History" onPress={() => router.push('/history')} />
        <NavRow label="Stats" onPress={() => router.push('/stats')} />
        <NavRow label="Settings" onPress={() => router.push('/settings')} />
      </View>
    </Screen>
  );
}

function ListeningSummary() {
  const { plays, status, reload } = useListening();

  if (status === 'loading') return <LoadingBlocks count={1} />;
  if (status === 'error') {
    return <ErrorState message="Your listening history could not be loaded." onRetry={reload} />;
  }

  const now = new Date();
  const streak = streakDays(plays, now);
  const minutes = totalMinutes(plays);

  return (
    <>
      <Secondary className="mb-4">
        {streak > 0 ? `🔥 ${streak}-day streak · ` : ''}
        {minutes} min total
      </Secondary>
      <WeekChart days={thisWeek(plays, now)} />
    </>
  );
}
