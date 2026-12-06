import { View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemeCard } from '@/components/theme-card';
import { themes } from '@/data/catalog';

/**
 * Explore: the five themes, two to a row.
 *
 * The grid is half-width cells with their own padding rather than a `gap`, so the columns are
 * exactly 50% and cannot reflow to one per row on a narrow phone.
 *
 * The wireframe also shows "By length" chips. Filtering by length is only meaningful once there
 * are tracks in every theme (MED-54 to MED-57), so it is built then.
 */
export default function Explore() {
  const ordered = [...themes].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <Screen title="Explore">
      <View className="-mx-1.5 flex-row flex-wrap">
        {ordered.map((theme) => (
          <View key={theme.slug} className="w-1/2 px-1.5 pb-3">
            <ThemeCard theme={theme} />
          </View>
        ))}
      </View>
    </Screen>
  );
}
