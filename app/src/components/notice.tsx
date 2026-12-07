import Feather from '@expo/vector-icons/Feather';
import { View } from 'react-native';

import colors from '@/theme/colors';

import { Caption } from './text';

/**
 * One sentence in a tinted box: something went wrong, or something the person should know before
 * they carry on ("Check your email").
 *
 * `accessibilityLiveRegion` so a message that appears after a tap is announced rather than
 * silently drawn — the failure of a sign-in attempt must not be visual only.
 */

type Props = {
  message: string;
  tone: 'error' | 'info';
};

export function Notice({ message, tone }: Props) {
  const isError = tone === 'error';

  return (
    <View
      className={`mb-4 flex-row items-start gap-2.5 rounded-2xl p-4 ${
        isError ? 'bg-bg-overlay' : 'bg-bg-raised'
      }`}
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
    >
      <View className="mt-0.5">
        <Feather
          name={isError ? 'alert-circle' : 'mail'}
          size={16}
          color={isError ? colors.danger : colors.accent.soft}
        />
      </View>
      <Caption className={`flex-1 ${isError ? 'text-danger' : 'text-text-primary'}`}>
        {message}
      </Caption>
    </View>
  );
}
