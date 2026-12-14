import type { NetworkState } from 'expo-network';

/**
 * Whether the phone is known to be offline.
 *
 * Only when the phone says so: `expo-network` leaves both fields undefined until it has checked,
 * and a strip that flashes "You're offline" at every launch would be worse than none. Connected
 * to Wi-Fi with no internet behind it (a hotel portal, a dead router) counts as offline, because
 * a track cannot stream through it either.
 */
export function isOffline(
  state: Pick<NetworkState, 'isConnected' | 'isInternetReachable'>,
): boolean {
  return state.isConnected === false || state.isInternetReachable === false;
}
