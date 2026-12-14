import { Pressable, Text, View } from 'react-native';

import { MOODS, type Mood } from '@/mood/moods';

import { Caption } from './text';

/**
 * The five faces of the mood check-in (MED-41, design §2). One tap answers; there is no separate
 * confirm, because the answer is not worth a second tap and can be skipped altogether.
 *
 * Each face is a button at least 56pt square — larger than the 44pt minimum, because these are
 * the whole screen's purpose — and is read out by its word ("Stressed"), not its emoji.
 */
export function MoodPicker({ onPick }: { onPick: (mood: Mood) => void }) {
  return (
    <View className="flex-row justify-between">
      {MOODS.map(({ value, emoji, label }) => (
        <Pressable
          key={value}
          className="min-h-[56px] min-w-[56px] items-center rounded-2xl px-1 py-3 active:bg-bg-raised"
          onPress={() => onPick(value)}
          accessibilityRole="button"
          accessibilityLabel={label}
        >
          {/* The emoji is decoration for the label above; hidden so it is not read twice. */}
          <Text
            className="text-[34px] leading-[42px]"
            importantForAccessibility="no"
            accessible={false}
          >
            {emoji}
          </Text>
          <Caption className="mt-1">{label}</Caption>
        </Pressable>
      ))}
    </View>
  );
}
