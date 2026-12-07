import { useRouter } from 'expo-router';
import { useCallback } from 'react';

import type { Track } from '@/data/catalog';

import { usePlayer } from './player-context';

/**
 * Start a track and show the player — what tapping a track anywhere in the app does.
 *
 * Every locked track opens for now. The lock icon on a row is honest about the plan, but there
 * is no subscription to check against until RevenueCat and the paywall land (MED-42), and
 * refusing the tap with nowhere to send the user would be worse than letting it play.
 */
export function useOpenTrack(): (track: Track) => void {
  const router = useRouter();
  const { openTrack } = usePlayer();

  return useCallback(
    (track: Track) => {
      openTrack(track);
      router.push('/player');
    },
    [openTrack, router],
  );
}
