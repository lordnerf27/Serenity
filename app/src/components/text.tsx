import { Text, type TextProps } from 'react-native';

/**
 * The type scale from docs/design/README.md §3, one component per role, so sizes, line heights,
 * families and default colours stay consistent across screens instead of being retyped.
 *
 * All of them keep React Native's default `allowFontScaling`, so the phone's text-size setting
 * is respected (design §3). Layouts must survive 1.3x without clipping.
 */

type Props = TextProps & { className?: string };

function styled(base: string, defaults: TextProps = {}) {
  return function StyledText({ className, ...props }: Props) {
    return <Text {...defaults} className={className ? `${base} ${className}` : base} {...props} />;
  };
}

// Titles are announced as headings, which is how a screen-reader user jumps through a screen.
// A caller can still override the role, as a big number on a stats card does.

/** Screen title, 28px Nunito. One per screen. */
export const ScreenTitle = styled('font-heading-bold text-title leading-title text-text-primary', {
  accessibilityRole: 'header',
});

/** Section heading within a screen, 20px Nunito. */
export const SectionTitle = styled('font-heading text-section leading-section text-text-primary', {
  accessibilityRole: 'header',
});

/** Default reading text, 17px Inter. */
export const Body = styled('font-body text-body leading-body text-text-primary');

/** Subtitles and durations, 15px Inter. */
export const Secondary = styled('font-body text-secondary leading-secondary text-text-secondary');

/** Hints and labels, 13px Inter. Decorative or supporting only. */
export const Caption = styled('font-body text-caption leading-caption text-text-secondary');
