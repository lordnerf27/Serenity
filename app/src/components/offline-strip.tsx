import Feather from '@expo/vector-icons/Feather';
import { useNetworkState } from 'expo-network';
import { View } from 'react-native';

import { isOffline } from '@/network/offline';
import colors from '@/theme/colors';

import { Caption } from './text';

/**
 * "You're offline" at the top of a screen, while the phone has no internet (design §2, the
 * offline strip in MED-45).
 *
 * Says what still works rather than only that something is wrong: the catalog is kept on the
 * phone, so browsing carries on, but a track has to stream. Announced politely, once, when it
 * appears.
 */
export function OfflineStrip() {
  const network = useNetworkState();
  if (!isOffline(network)) return null;

  return (
    <View
      className="mb-4 flex-row items-center gap-2 rounded-2xl bg-bg-raised px-4 py-3"
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
    >
      <Feather name="wifi-off" size={16} color={colors.warm.soft} />
      <Caption className="flex-1 text-text-primary">
        You&apos;re offline. You can still browse; tracks need a connection to play.
      </Caption>
    </View>
  );
}
