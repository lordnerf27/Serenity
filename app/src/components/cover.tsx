import { View } from 'react-native';

import { coverTint } from '@/theme/cover-tints';

import { SectionTitle } from './text';

/**
 * Stand-in for cover art until MED-61 produces it: a tinted square carrying the title's first
 * letter. Deliberately not an empty grey box — at mini-player size the letter is what tells two
 * tracks apart. Tints come from `src/theme/cover-tints.ts`.
 */

type Props = {
  themeSlug: string;
  label: string;
  /** Tailwind size classes, e.g. 'h-14 w-14'. */
  className?: string;
};

export function Cover({ themeSlug, label, className = 'h-14 w-14' }: Props) {
  return (
    <View
      className={`items-center justify-center rounded-2xl ${className}`}
      style={{ backgroundColor: coverTint(themeSlug) }}
      // Decoration: the title beside it is what a screen reader should say, not a lone letter.
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <SectionTitle className="text-accent-soft">{label.charAt(0)}</SectionTitle>
    </View>
  );
}
