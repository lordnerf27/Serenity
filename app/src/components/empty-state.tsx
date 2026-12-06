import { View } from 'react-native';

import { Secondary } from './text';

/**
 * Shown where a screen has nothing to list yet. Says what will appear, so an empty screen reads
 * as "not built yet" rather than "broken".
 */
export function EmptyState({ message }: { message: string }) {
  return (
    <View className="rounded-2xl bg-bg-raised p-5">
      <Secondary>{message}</Secondary>
    </View>
  );
}
