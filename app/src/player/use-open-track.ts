import { useRouter } from 'expo-router';
import { useCallback } from 'react';

import type { Track } from '@/data/catalog';
import { useListening } from '@/listening/listening-context';

import { usePlayer } from './player-context';

/**
 * Start a track and show the player — what tapping play anywhere in the app does.
 *
 * A meditation started from the top first asks how you feel (the mood check-in, MED-41), which
 * starts the track itself once answered or skipped. A resumed meditation does not ask again —
 * that listen's "before" is the one asked when it was first begun — and a sleep sound never asks:
 * it is for falling asleep, not for a session with a before and an after.
 *
 * Every locked track opens for now. The lock icon on a row is honest about the plan, but there
 * is no subscription to check against until RevenueCat and the paywall land (MED-42), and
 * refusing the tap with nowhere to send the user would be worse than letting it play.
 */
export function useOpenTrack(): (track: Track) => void {
  const router = useRouter();
  const { openTrack } = usePlayer();
  const { resumeFrom } = useListening();

  return useCallback(
    (track: Track) => {
      const startsFresh = resumeFrom(track.id, track.durationSeconds) === 0;
      if (track.kind === 'meditation' && startsFresh) {
        router.push({ pathname: '/check-in', params: { track: track.id } });
        return;
      }
      openTrack(track);
      router.push('/player');
    },
    [openTrack, resumeFrom, router],
  );
}
