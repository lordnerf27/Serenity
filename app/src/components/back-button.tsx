import Feather from '@expo/vector-icons/Feather';
import { useCanGoBack, useRouter } from 'expo-router';
import { Pressable } from 'react-native';

import colors from '@/theme/colors';

/**
 * Back control for screens that draw their own header. 44x44 to meet the minimum tap target in
 * design §3, offset left so the icon still lines up with the 20px side padding.
 *
 * Falls back to Home when there is no history: a screen opened straight from a link — a share
 * link, or a reminder notification (MED-43) — is the first entry in the stack, and `back()` there
 * does nothing, leaving no way out.
 */
export function BackButton() {
  const router = useRouter();
  const canGoBack = useCanGoBack();

  return (
    <Pressable
      className="-ml-3 h-11 w-11 items-center justify-center rounded-full active:bg-bg-overlay"
      accessibilityRole="button"
      accessibilityLabel={canGoBack ? 'Go back' : 'Go to Home'}
      onPress={() => (canGoBack ? router.back() : router.replace('/'))}
    >
      <Feather name="chevron-left" size={26} color={colors.text.primary} />
    </Pressable>
  );
}
