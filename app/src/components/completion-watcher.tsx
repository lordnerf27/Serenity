import { useRouter } from 'expo-router';
import { useEffect } from 'react';

import { usePlayer } from '@/player/player-context';

/**
 * Opens the completion screen (MED-41) when a meditation plays to its end, wherever the person is
 * in the app — on the player, browsing with the mini-player, or with the phone locked, in which
 * case it is waiting when they come back.
 *
 * Renders nothing. Mounted by the root layout only where the signed-in screens exist, so a track
 * that ends during sign-out cannot push a screen the navigator no longer has.
 */
export function CompletionWatcher() {
  const router = useRouter();
  const { onTrackFinished } = usePlayer();

  useEffect(
    () =>
      onTrackFinished((track) => {
        router.push({ pathname: '/complete', params: { track: track.id } });
      }),
    [onTrackFinished, router],
  );

  return null;
}
