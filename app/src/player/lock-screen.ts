import type { AudioLockScreenOptions, AudioMetadata } from 'expo-audio';

import { findTheme, type Track } from '@/data/catalog';

import { SKIP_SECONDS } from './player-math';

/**
 * What the phone shows while the app is not on screen: the lock screen, the notification shade,
 * CarPlay / Android Auto, and the controls on headphones and watches.
 *
 * This is not decoration. On Android, `expo-audio` warns that sustained background playback needs
 * `setActiveForLockScreen`, or the OS stops the audio after roughly three minutes — a twenty-minute
 * meditation would die two-thirds of the way in. (Checked in the installed 58.0.12 declarations:
 * `AudioPlayer.setActiveForLockScreen(active, metadata?, options?)`, `updateLockScreenMetadata`,
 * `clearLockScreenControls`, and `AudioMetadata` = title / artist / albumTitle / artworkUrl.)
 */

/**
 * Only the controls this app has something to do.
 *
 * No next/previous: there is no queue — one track is chosen and played (design §2). The skip
 * buttons match the ±15 s on the player screen, so the lock screen and the app behave alike.
 */
export const LOCK_SCREEN_OPTIONS: AudioLockScreenOptions = {
  showSeekForward: true,
  showSeekBackward: true,
  showNextTrack: false,
  showPreviousTrack: false,
  isLiveStream: false,
  seekForwardIntervalSeconds: SKIP_SECONDS,
  seekBackwardIntervalSeconds: SKIP_SECONDS,
};

/** The app's name as the artist line, which is where phones show "who" is playing. */
const ARTIST = 'Serenity';

/**
 * Title, theme and artist for the lock screen.
 *
 * No `artworkUrl`: cover art does not exist yet (MED-61), and a missing image is better than a
 * broken one — both platforms fall back to the app icon. It is one field to add here afterwards.
 */
export function lockScreenMetadata(track: Track): AudioMetadata {
  const theme = findTheme(track.themeSlug);
  return {
    title: track.title,
    artist: ARTIST,
    ...(theme === undefined ? {} : { albumTitle: theme.title }),
  };
}
