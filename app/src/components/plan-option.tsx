import Feather from '@expo/vector-icons/Feather';
import { Pressable, View } from 'react-native';

import type { Plan } from '@/paywall/plans';
import colors from '@/theme/colors';

import { Body, Caption } from './text';

/**
 * One choosable subscription plan.
 *
 * A radio row rather than two cards side by side: the prices are the thing being compared, and
 * reading them down one column is easier than across. The whole row is the tap target, and the
 * selected state is carried by the ring *and* the filled circle, so it does not rest on colour
 * alone.
 */

type Props = {
  plan: Plan;
  selected: boolean;
  onSelect: () => void;
};

export function PlanOption({ plan, selected, onSelect }: Props) {
  return (
    <Pressable
      className={`mb-3 min-h-[64px] flex-row items-center gap-3 rounded-2xl p-4 active:bg-bg-overlay ${
        selected ? 'border border-accent bg-bg-overlay' : 'bg-bg-raised'
      }`}
      onPress={onSelect}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={`${plan.title}, ${plan.price}${plan.note === undefined ? '' : `, ${plan.note}`}`}
    >
      <Feather
        name={selected ? 'check-circle' : 'circle'}
        size={20}
        color={selected ? colors.accent.DEFAULT : colors.text.muted}
      />
      <View className="flex-1">
        <Body>{plan.title}</Body>
        {plan.note === undefined ? null : <Caption className="mt-0.5">{plan.note}</Caption>}
      </View>
      <Body className={selected ? 'text-text-primary' : 'text-text-secondary'}>{plan.price}</Body>
    </Pressable>
  );
}
