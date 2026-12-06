import { View } from 'react-native';

import { SectionTitle } from './text';

/**
 * Stand-in for cover art until MED-61 produces it: a tinted square carrying the title's first
 * letter. Deliberately not an empty grey box — at mini-player size the letter is what tells two
 * tracks apart. Tints come from the per-theme palette in docs/design/README.md §3.
 */

const tints: Record<string, string> = {
  'stress-relief': 'bg-[#1e2b40]',
  'study-mode': 'bg-[#352a1c]',
  'work-mode': 'bg-[#2b2440]',
  'anxiety-ease': 'bg-[#1c3330]',
  'calm-mind': 'bg-[#3a2a24]',
};

type Props = {
  themeSlug: string;
  label: string;
  /** Tailwind size classes, e.g. 'h-14 w-14'. */
  className?: string;
};

export function Cover({ themeSlug, label, className = 'h-14 w-14' }: Props) {
  const tint = tints[themeSlug] ?? 'bg-bg-overlay';

  return (
    <View className={`items-center justify-center rounded-2xl ${tint} ${className}`}>
      <SectionTitle className="text-accent-soft">{label.charAt(0)}</SectionTitle>
    </View>
  );
}
