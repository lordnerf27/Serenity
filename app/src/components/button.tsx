import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import colors from '@/theme/colors';

/**
 * The two button shapes the app uses (design §3): a filled accent button for the one action a
 * screen is for, and a quiet one for the alternative beside it.
 *
 * Both are full-round, at least 44pt tall, and keep their label centred while busy so the button
 * does not change size when tapped. `busy` also disables them, because every use is a network
 * call that must not be fired twice.
 */

type Props = {
  label: string;
  onPress: () => void;
  busy?: boolean;
  disabled?: boolean;
};

function Base({
  label,
  onPress,
  busy = false,
  disabled = false,
  className,
  textClassName,
  spinnerColor,
}: Props & { className: string; textClassName: string; spinnerColor: string }) {
  const inactive = busy || disabled;

  return (
    <Pressable
      className={`min-h-[52px] flex-row items-center justify-center rounded-full px-6 py-4 ${className} ${
        inactive ? 'opacity-60' : ''
      }`}
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive, busy }}
    >
      <Text className={`font-body-medium text-body leading-body ${textClassName}`}>{label}</Text>
      {busy ? (
        // Beside the label rather than replacing it, so the button keeps its width.
        <View className="ml-2">
          <ActivityIndicator size="small" color={spinnerColor} />
        </View>
      ) : null}
    </Pressable>
  );
}

/** The one action a screen exists for. One per screen. */
export function PrimaryButton(props: Props) {
  return (
    <Base
      {...props}
      className="bg-accent active:bg-accent-strong"
      textClassName="text-bg-base"
      spinnerColor={colors.bg.base}
    />
  );
}

/** The alternative beside the primary action — "I already have an account", "Not now". */
export function SecondaryButton(props: Props) {
  return (
    <Base
      {...props}
      className="bg-bg-raised active:bg-bg-overlay"
      textClassName="text-text-primary"
      spinnerColor={colors.text.primary}
    />
  );
}

/** A plain tappable sentence, for the third-rank action: "Forgot your password?". */
export function TextButton({ label, onPress }: Pick<Props, 'label' | 'onPress'>) {
  return (
    <Pressable
      className="min-h-[44px] justify-center"
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Text className="font-body text-secondary leading-secondary text-accent-soft">{label}</Text>
    </Pressable>
  );
}
