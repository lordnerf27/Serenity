import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';

import type { Theme } from '@/data/catalog';
import { tracksInTheme } from '@/data/catalog';

import { Cover } from './cover';
import { Body, Caption } from './text';

/**
 * A theme on the Explore grid. Opens the theme page.
 *
 * `flex-1` makes the card fill its cell, so two cards on the same row match height even when one
 * title wraps to two lines.
 */
export function ThemeCard({ theme }: { theme: Theme }) {
  const router = useRouter();
  const count = tracksInTheme(theme.slug).length;

  return (
    <Pressable
      className="flex-1 rounded-2xl bg-bg-raised p-4 active:bg-bg-overlay"
      accessibilityRole="button"
      accessibilityLabel={theme.title}
      onPress={() => router.push({ pathname: '/theme/[slug]', params: { slug: theme.slug } })}
    >
      <Cover themeSlug={theme.slug} label={theme.title} className="h-16 w-16" />
      <View className="mt-3">
        <Body numberOfLines={2}>{theme.title}</Body>
        <Caption className="mt-1">{count > 0 ? `${count} tracks` : 'Coming soon'}</Caption>
      </View>
    </Pressable>
  );
}
