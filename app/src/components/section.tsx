import type { ReactNode } from 'react';
import { View } from 'react-native';

import { SectionTitle } from './text';

type Props = {
  title: string;
  children: ReactNode;
};

/** A titled block within a screen, with a 32px gap to the next one (design §3 spacing steps). */
export function Section({ title, children }: Props) {
  return (
    <View className="mb-8">
      <SectionTitle>{title}</SectionTitle>
      <View className="mt-3">{children}</View>
    </View>
  );
}
