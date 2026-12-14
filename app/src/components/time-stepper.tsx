import Feather from '@expo/vector-icons/Feather';
import { Pressable, View } from 'react-native';

import { SectionTitle } from '@/components/text';
import {
  reminderTimeLabel,
  stepReminderTime,
  STEP_MINUTES,
  type ReminderTime,
} from '@/reminders/reminder-time';
import colors from '@/theme/colors';

/**
 * Picking a time with two buttons and a label: − 9:00 pm +, fifteen minutes a tap.
 *
 * Not the platform's wheel picker, on purpose. That needs `@react-native-community/datetimepicker`
 * — a native dependency whose appearance cannot be judged without a development build, which this
 * project does not have yet. This is plain React Native, so it looks the same everywhere and can
 * be read by a screen reader as what it is. If the wheel turns out to be worth it once there is a
 * phone to look at, this component is the only thing that changes.
 */
export function TimeStepper({
  value,
  onChange,
  disabled = false,
}: {
  value: ReminderTime;
  onChange: (time: ReminderTime) => void;
  disabled?: boolean;
}) {
  return (
    <View className="flex-row items-center justify-between rounded-2xl bg-bg-raised px-2 py-2">
      <StepButton
        icon="minus"
        label={`${STEP_MINUTES} minutes earlier`}
        disabled={disabled}
        onPress={() => onChange(stepReminderTime(value, -1))}
      />
      <SectionTitle
        className="text-text-primary"
        accessibilityLabel={`Reminder at ${reminderTimeLabel(value)}`}
      >
        {reminderTimeLabel(value)}
      </SectionTitle>
      <StepButton
        icon="plus"
        label={`${STEP_MINUTES} minutes later`}
        disabled={disabled}
        onPress={() => onChange(stepReminderTime(value, 1))}
      />
    </View>
  );
}

/** 48px square, so it clears the 44px minimum touch target on both platforms (design §3). */
function StepButton({
  icon,
  label,
  disabled,
  onPress,
}: {
  icon: 'minus' | 'plus';
  label: string;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      className="h-12 w-12 items-center justify-center rounded-full active:bg-bg-overlay"
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
    >
      <Feather
        name={icon}
        size={20}
        color={disabled ? colors.text.secondary : colors.text.primary}
      />
    </Pressable>
  );
}
