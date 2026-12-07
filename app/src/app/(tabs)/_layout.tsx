import Feather from '@expo/vector-icons/Feather';
import { BottomTabBar, Tabs } from 'expo-router/tabs';
import type { ComponentProps } from 'react';

import { MiniPlayer } from '@/components/mini-player';
import colors from '@/theme/colors';
import fonts from '@/theme/fonts';

type FeatherName = ComponentProps<typeof Feather>['name'];

// Inactive tint is `text.secondary`, not `text.muted`: tab labels have to be read, and
// docs/design/README.md §3 reserves `text.muted` for text that does not.
const activeTint = colors.accent.DEFAULT;
const inactiveTint = colors.text.secondary;

/**
 * Tab bar icons. Driven by `focused` rather than the colour the navigator passes in, which it
 * types loosely enough to include Android colour integers.
 */
function tabIcon(name: FeatherName) {
  return function TabIcon({ focused, size }: { focused: boolean; size: number }) {
    return <Feather name={name} size={size} color={focused ? activeTint : inactiveTint} />;
  };
}

/** The four tabs (D22). Library and Stats live inside You rather than taking tabs of their own. */
export default function TabsLayout() {
  return (
    <Tabs
      // The mini-player is part of the tab bar rather than a floating overlay, so it sits exactly
      // on top of it on every device without hard-coding the bar's height (MED-36).
      tabBar={(props) => (
        <>
          <MiniPlayer />
          <BottomTabBar {...props} />
        </>
      )}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: activeTint,
        tabBarInactiveTintColor: inactiveTint,
        tabBarStyle: { backgroundColor: colors.bg.raised, borderTopWidth: 0 },
        tabBarLabelStyle: { fontFamily: fonts['body-medium'][0], fontSize: 11 },
        sceneStyle: { backgroundColor: colors.bg.base },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: tabIcon('home') }} />
      <Tabs.Screen name="explore" options={{ title: 'Explore', tabBarIcon: tabIcon('compass') }} />
      <Tabs.Screen name="sleep" options={{ title: 'Sleep', tabBarIcon: tabIcon('moon') }} />
      <Tabs.Screen name="you" options={{ title: 'You', tabBarIcon: tabIcon('user') }} />
    </Tabs>
  );
}
