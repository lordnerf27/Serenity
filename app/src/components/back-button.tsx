import Feather from '@expo/vector-icons/Feather';
import { useRouter } from 'expo-router';
import { Pressable } from 'react-native';

import colors from '@/theme/colors';

/**
 * Back control for screens that draw their own header. 44x44 to meet the minimum tap target in
 * design §3, offset left so the icon still lines up with the 20px side padding.
 */
export function BackButton() {
  const router = useRouter();

  return (
    <Pressable
      className="-ml-3 h-11 w-11 items-center justify-center rounded-full active:bg-bg-overlay"
      accessibilityRole="button"
      accessibilityLabel="Go back"
      onPress={() => router.back()}
    >
      <Feather name="chevron-left" size={26} color={colors.text.primary} />
    </Pressable>
  );
}
