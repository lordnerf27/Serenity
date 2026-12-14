import { View } from 'react-native';

import type { WeekDay } from '@/listening/stats';

import { Caption } from './text';

/** The tallest bar, in px. A day with no listening still shows a sliver, so the week reads as seven days. */
const BAR_HEIGHT = 72;
const EMPTY_BAR = 3;

const FULL_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/**
 * Minutes per day this week, Monday to Sunday (design §2, You). Plain views rather than a chart
 * library: seven bars do not need one. Read out as one sentence per day to a screen reader.
 */
export function WeekChart({ days }: { days: WeekDay[] }) {
  const most = Math.max(1, ...days.map((day) => day.minutes));
  const description = days
    .map((day, index) => `${FULL_NAMES[index]} ${day.minutes} minutes`)
    .join(', ');

  return (
    <View
      className="rounded-2xl bg-bg-raised p-4"
      accessible
      accessibilityLabel={`This week: ${description}`}
    >
      <Caption>This week</Caption>
      <View className="mt-3 flex-row items-end justify-between" style={{ height: BAR_HEIGHT }}>
        {days.map((day, index) => (
          <View
            key={index}
            className={`w-6 rounded-md ${day.isToday ? 'bg-warm' : 'bg-accent'}`}
            style={{
              height:
                day.minutes > 0
                  ? Math.max(EMPTY_BAR * 2, (day.minutes / most) * BAR_HEIGHT)
                  : EMPTY_BAR,
              opacity: day.minutes > 0 ? 1 : 0.35,
            }}
          />
        ))}
      </View>
      <View className="mt-2 flex-row justify-between">
        {days.map((day, index) => (
          <Caption key={index} className={`w-6 text-center ${day.isToday ? 'text-warm' : ''}`}>
            {day.label}
          </Caption>
        ))}
      </View>
    </View>
  );
}
