import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, View } from 'react-native';

/**
 * The loading state from design §2: soft placeholder blocks in `bg.raised` that pulse slowly
 * (1.6 s), never a spinner in a list. Holds still when Reduce Motion is on.
 */
export function LoadingBlocks({ count = 3 }: { count?: number }) {
  // useState's initialiser rather than a ref: the value is created once and read during render,
  // which the React Compiler allows for state and not for refs (as in breathe.tsx).
  const [opacity] = useState(() => new Animated.Value(1));

  useEffect(() => {
    let loop: Animated.CompositeAnimation | null = null;
    let cancelled = false;

    void AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (cancelled || reduced) return;
      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(opacity, { toValue: 0.5, duration: 800, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 1, duration: 800, useNativeDriver: true }),
        ]),
      );
      loop.start();
    });

    return () => {
      cancelled = true;
      loop?.stop();
    };
  }, [opacity]);

  return (
    <View accessibilityRole="progressbar" accessibilityLabel="Loading">
      {Array.from({ length: count }, (_, index) => (
        <Animated.View
          key={index}
          className="mb-3 h-20 rounded-2xl bg-bg-raised"
          style={{ opacity }}
        />
      ))}
    </View>
  );
}
