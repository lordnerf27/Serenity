import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenTitle } from './text';

/**
 * Screen frames. `bg.base`, 20px side padding, scrollable, clear of the status bar and the tab
 * bar (design §3).
 */

type FrameProps = {
  children: ReactNode;
  /** Extra bottom padding, for screens that will sit under the mini-player (MED-36). */
  bottomInset?: number;
};

/** The frame on its own, for screens that draw their own header. */
export function ScreenScroll({ children, bottomInset = 0 }: FrameProps) {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      className="flex-1 bg-bg-base"
      contentContainerStyle={{
        paddingTop: insets.top + 12,
        paddingBottom: bottomInset + 32,
        paddingHorizontal: 20,
      }}
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  );
}

/** The frame with a screen title at the top — what most tabs use. */
export function Screen({ title, children, bottomInset }: FrameProps & { title: string }) {
  return (
    <ScreenScroll bottomInset={bottomInset}>
      <ScreenTitle>{title}</ScreenTitle>
      <View className="mt-6">{children}</View>
    </ScreenScroll>
  );
}
