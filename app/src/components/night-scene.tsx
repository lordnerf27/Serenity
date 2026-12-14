import { useEffect, useState } from 'react';
import { Animated, Easing, View } from 'react-native';

import { useReduceMotion } from '@/lib/use-reduce-motion';
import colors from '@/theme/colors';
import { coverTint } from '@/theme/cover-tints';

/**
 * The player's looping lo-fi visual (design §2, Player: "looping lo-fi scene (window, rain,
 * lamp)"): the app icon's night window, with rain sliding down the glass and the lamp's glow
 * slowly breathing in the corner, on the track's theme tint.
 *
 * Built from views rather than a video, so it costs no download, matches the icon exactly and
 * takes the theme's colour. Every animation runs on the native driver, off the JavaScript thread,
 * so it cannot stutter while the player re-renders twice a second.
 *
 * It moves only while the audio plays — a paused track is a still room — and never with Reduce
 * Motion on. Decoration only: hidden from screen readers, which read the title below it.
 */

const SIZE = 256;
const WINDOW_WIDTH = 150;
const WINDOW_HEIGHT = 178;
const FRAME = 5;
const PANE = '#16131f';

/** Fixed rather than random, so the rain falls the same way every time the player opens. */
const DROPS = [
  { x: 14, delay: 0, duration: 1900, length: 16 },
  { x: 32, delay: 700, duration: 2300, length: 12 },
  { x: 47, delay: 300, duration: 1700, length: 18 },
  { x: 63, delay: 1200, duration: 2100, length: 14 },
  { x: 78, delay: 500, duration: 1800, length: 16 },
  { x: 92, delay: 1500, duration: 2400, length: 12 },
  { x: 106, delay: 200, duration: 2000, length: 18 },
  { x: 121, delay: 900, duration: 1750, length: 14 },
  { x: 134, delay: 1300, duration: 2200, length: 12 },
];

export function NightScene({ themeSlug, moving }: { themeSlug: string; moving: boolean }) {
  const reduceMotion = useReduceMotion();
  const animate = moving && !reduceMotion;

  // Created once, never read during render (the same pattern as the Breathe circle).
  const [drops] = useState(() => DROPS.map(() => new Animated.Value(0)));
  const [glow] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!animate) return;

    const rain = drops.map((value, index) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(DROPS[index].delay),
          Animated.timing(value, {
            toValue: 1,
            duration: DROPS[index].duration,
            easing: Easing.in(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(value, { toValue: 0, duration: 0, useNativeDriver: true }),
        ]),
      ),
    );
    const lamp = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, {
          toValue: 1,
          duration: 4000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(glow, {
          toValue: 0,
          duration: 4000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );

    const all = Animated.parallel([...rain, lamp]);
    all.start();
    return () => all.stop();
  }, [animate, drops, glow]);

  return (
    <View
      className="items-center justify-center overflow-hidden rounded-3xl"
      style={{ width: SIZE, height: SIZE, backgroundColor: coverTint(themeSlug) }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {/* The lamp, from the lower left, as on the icon. */}
      <Animated.View
        className="absolute rounded-full"
        style={{
          width: 220,
          height: 220,
          left: -110,
          bottom: -110,
          backgroundColor: colors.warm.DEFAULT,
          opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.1, 0.2] }),
        }}
      />

      {/* The window: an arch with a lavender frame, standing on its sill. */}
      <View
        className="overflow-hidden"
        style={{
          width: WINDOW_WIDTH,
          height: WINDOW_HEIGHT,
          borderTopLeftRadius: WINDOW_WIDTH / 2,
          borderTopRightRadius: WINDOW_WIDTH / 2,
          borderWidth: FRAME,
          borderBottomWidth: 0,
          borderColor: colors.accent.soft,
          backgroundColor: PANE,
        }}
      >
        <Moon />
        <Star left={28} top={52} size={4} />
        <Star left={52} top={112} size={3} />
        <Star left={108} top={128} size={3} />

        {DROPS.map((drop, index) => (
          <Animated.View
            key={drop.x}
            className="absolute"
            style={{
              left: drop.x,
              top: -drop.length,
              width: 1.5,
              height: drop.length,
              borderRadius: 1,
              backgroundColor: colors.accent.soft,
              opacity: animate ? 0.35 : 0,
              transform: [
                {
                  translateY: drops[index].interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, WINDOW_HEIGHT + drop.length],
                  }),
                },
              ],
            }}
          />
        ))}
      </View>
      <View
        style={{
          width: WINDOW_WIDTH + 26,
          height: FRAME + 2,
          backgroundColor: colors.accent.soft,
        }}
      />
    </View>
  );
}

/** A crescent: a warm disc with a pane-coloured disc over most of it. */
function Moon() {
  return (
    <View className="absolute" style={{ left: 50, top: 34, width: 46, height: 46 }}>
      <View
        className="absolute rounded-full"
        style={{ width: 46, height: 46, backgroundColor: colors.warm.soft }}
      />
      <View
        className="absolute rounded-full"
        style={{ left: 11, top: -7, width: 40, height: 40, backgroundColor: PANE }}
      />
    </View>
  );
}

function Star({ left, top, size }: { left: number; top: number; size: number }) {
  return (
    <View
      className="absolute rounded-full"
      style={{ left, top, width: size, height: size, backgroundColor: colors.text.primary }}
    />
  );
}
