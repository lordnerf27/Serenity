import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton } from './back-button';
import { Body, ScreenTitle } from './text';

/**
 * The frame the signed-out screens share: `bg.base`, 20px sides, a title and a line of
 * explanation, and the form below.
 *
 * It is not `Screen` from `screen.tsx` because that frame leaves room for the mini-player and
 * reads the player context — neither of which exists for someone who is not signed in — and
 * because a form needs to get out of the keyboard's way. `KeyboardAvoidingView` with `padding` is
 * the iOS half of that; on Android the window resizes itself, so `height` would double the
 * effect and push the form off the top.
 */

type Props = {
  title: string;
  /** One sentence under the title. Omitted on screens where the title says enough. */
  intro?: string;
  /** Whether to draw the back control. The first screen of the flow has nowhere to go back to. */
  canGoBack?: boolean;
  children: ReactNode;
};

export function AuthScreen({ title, intro, canGoBack = true, children }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-bg-base"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: insets.top + 12,
          paddingBottom: insets.bottom + 24,
          paddingHorizontal: 20,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {canGoBack ? <BackButton /> : null}
        <View className="mt-6">
          <ScreenTitle>{title}</ScreenTitle>
          {intro === undefined ? null : <Body className="mt-3 text-text-secondary">{intro}</Body>}
        </View>
        <View className="mt-8 flex-1">{children}</View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
