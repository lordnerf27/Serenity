import Feather from '@expo/vector-icons/Feather';
import { Pressable } from 'react-native';

import colors from '@/theme/colors';

import { Secondary } from './text';

/** A tappable row with a chevron, leading to another screen — the You tab is built from these. */
export function NavRow({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      className="min-h-[56px] flex-row items-center justify-between rounded-2xl bg-bg-raised px-4 active:bg-bg-overlay"
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Secondary className="text-text-primary">{label}</Secondary>
      <Feather name="chevron-right" size={20} color={colors.text.secondary} />
    </Pressable>
  );
}
