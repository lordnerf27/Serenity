import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePlayer } from '@/player/player-context';

import { MINI_PLAYER_HEIGHT } from './mini-player';
import { OfflineStrip } from './offline-strip';
import { ScreenTitle } from './text';

/**
 * Screen frames. `bg.base`, 20px side padding, scrollable, clear of the status bar and the tab
 * bar (design §3).
 *
 * The frame — not each screen — accounts for the mini-player, so the last row of any list stays
 * reachable while something is playing and no screen has to remember to do it.
 */

type FrameProps = {
  children: ReactNode;
};

/** The frame on its own, for screens that draw their own header. */
export function ScreenScroll({ children }: FrameProps) {
  const insets = useSafeAreaInsets();
  const { track } = usePlayer();

  return (
    <ScrollView
      className="flex-1 bg-bg-base"
      contentContainerStyle={{
        paddingTop: insets.top + 12,
        paddingBottom: (track === null ? 0 : MINI_PLAYER_HEIGHT) + 32,
        paddingHorizontal: 20,
      }}
      showsVerticalScrollIndicator={false}
      // A tap on a button or a search result works while the keyboard is up, instead of only
      // closing the keyboard and needing a second tap.
      keyboardShouldPersistTaps="handled"
    >
      <OfflineStrip />
      {children}
    </ScrollView>
  );
}

/** The frame with a screen title at the top — what most tabs use. */
export function Screen({ title, children }: FrameProps & { title: string }) {
  return (
    <ScreenScroll>
      <ScreenTitle>{title}</ScreenTitle>
      <View className="mt-6">{children}</View>
    </ScreenScroll>
  );
}
