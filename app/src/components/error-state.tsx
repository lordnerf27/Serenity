import { View } from 'react-native';

import { SecondaryButton } from './button';
import { Secondary } from './text';

/**
 * The error state from design §2: one plain sentence about what failed, and **Try again**. Never
 * a code or a stack trace — those go to the log.
 */
export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <View className="rounded-2xl bg-bg-raised p-5">
      <Secondary>{message}</Secondary>
      <View className="mt-4">
        <SecondaryButton label="Try again" onPress={onRetry} />
      </View>
    </View>
  );
}
