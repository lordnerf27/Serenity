import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Pressable, View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { PrimaryButton, SecondaryButton } from '@/components/button';
import { ScreenScroll } from '@/components/screen';
import { Body, Caption, ScreenTitle, SectionTitle } from '@/components/text';
import {
  DEFAULT_PATTERN,
  PATTERNS,
  phaseAt,
  phaseLabel,
  secondsUntilNextPhase,
  type BreathPattern,
  type Position,
} from '@/breathe/patterns';

/**
 * The breathing exercise (design §1, listed under MED-37).
 *
 * How the timing works: nothing counts up. A timestamp is taken when you start, and each phase
 * ends by asking `phaseAt` where the clock says we are — so a hold that should last seven seconds
 * still lasts seven seconds in the tenth minute, and the screen re-renders once per phase rather
 * than once per frame.
 *
 * The circle is animated with React Native's own `Animated` rather than Reanimated (which is
 * installed as a dependency of Expo Router but not used anywhere yet). One scaling circle does not
 * need the worklet machinery, and `useNativeDriver` keeps it off the JavaScript thread either way
 * — which matters more here than anywhere, because a stutter in a breathing guide is the whole
 * failure.
 *
 * `prefers reduced motion` is honoured: with it on, the circle does not move at all and the
 * instruction carries the exercise on its own. Design §3 asks for that on the player's visual; a
 * pulsing circle is the stronger case for it.
 *
 * A light haptic tap marks the end of each whole breath (design §3), so the exercise can be
 * followed with eyes closed. The phone's own settings decide whether it is felt: iOS skips it when
 * system haptics are off, Android when touch vibration is. Its strength has not been judged on a
 * real phone yet.
 */

/** How small the circle gets at the bottom of a breath, as a fraction of its full size. */
const MIN_SCALE = 0.55;
const CIRCLE_SIZE = 220;

export default function BreatheScreen() {
  const [pattern, setPattern] = useState<BreathPattern>(DEFAULT_PATTERN);
  const [position, setPosition] = useState<Position | null>(null);
  const [reduceMotion, setReduceMotion] = useState(false);

  // Held in state rather than a ref so it is created exactly once and never read during render.
  const [scale] = useState(() => new Animated.Value(MIN_SCALE));

  const startedAt = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const running = position !== null;

  // Ask the phone, and keep listening: Reduce Motion can be turned on while the app is open.
  useEffect(() => {
    let cancelled = false;
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (!cancelled) setReduceMotion(enabled);
    });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      setReduceMotion(enabled);
    });
    return () => {
      cancelled = true;
      subscription.remove();
    };
  }, []);

  const stop = useCallback(() => {
    if (timer.current !== null) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    startedAt.current = null;
    setPosition(null);
    scale.stopAnimation();
    Animated.timing(scale, {
      toValue: MIN_SCALE,
      duration: 400,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start();
  }, [scale]);

  // Everything stops when the screen goes away, so a forgotten timer cannot fire into nothing.
  useEffect(() => stop, [stop]);

  const start = useCallback(
    (chosen: BreathPattern) => {
      if (timer.current !== null) clearTimeout(timer.current);
      const begun = Date.now();
      startedAt.current = begun;
      let cyclesSoFar = 0;

      /**
       * Show the phase the clock is in, animate the circle for whatever is left of it, and come
       * back exactly when it ends. Each step re-reads the clock, so a late timer corrects itself
       * instead of pushing the whole exercise along.
       */
      function step() {
        const from = startedAt.current;
        if (from === null) return;

        const elapsed = (Date.now() - from) / 1000;
        const next = phaseAt(chosen, elapsed);
        const remaining = secondsUntilNextPhase(chosen, elapsed);

        setPosition(next);

        if (next.completedCycles > cyclesSoFar) {
          cyclesSoFar = next.completedCycles;
          // Not awaited, and a failure ignored: a missing tap must never hold up the next phase.
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        }

        const target = next.phase.kind === 'in' || next.phase.kind === 'hold-in' ? 1 : MIN_SCALE;
        if (next.phase.kind === 'in' || next.phase.kind === 'out') {
          Animated.timing(scale, {
            toValue: target,
            duration: remaining * 1000,
            // Linear, deliberately: the circle is the pace to breathe at, and an eased edge would
            // tell you to inhale fastest in the middle of the breath.
            easing: Easing.linear,
            useNativeDriver: true,
          }).start();
        } else {
          scale.setValue(target);
        }

        timer.current = setTimeout(step, remaining * 1000);
      }

      step();
    },
    [scale],
  );

  function choose(next: BreathPattern) {
    setPattern(next);
    if (running) {
      // Switching mid-exercise restarts it: half a cycle of one pattern followed by half of
      // another is not an exercise.
      start(next);
    }
  }

  return (
    <ScreenScroll>
      <BackButton />
      <ScreenTitle className="mt-6">Breathe</ScreenTitle>

      <View className="mt-10 items-center">
        {/* Sized from the constant so the frame and the circle at full size cannot drift apart. */}
        <View
          className="items-center justify-center"
          style={{ width: CIRCLE_SIZE, height: CIRCLE_SIZE }}
        >
          <Animated.View
            className="rounded-full bg-accent/30"
            style={{
              width: CIRCLE_SIZE,
              height: CIRCLE_SIZE,
              transform: reduceMotion ? [] : [{ scale }],
            }}
          />
          <View className="absolute items-center">
            {/* Announced on every change, so the exercise works with the screen off as well. */}
            <SectionTitle accessibilityLiveRegion="polite">
              {position === null ? 'Ready' : phaseLabel(position.phase.kind)}
            </SectionTitle>
            {position === null ? null : (
              <Caption className="mt-1">
                {position.completedCycles === 0
                  ? 'First breath'
                  : `${position.completedCycles} ${position.completedCycles === 1 ? 'breath' : 'breaths'}`}
              </Caption>
            )}
          </View>
        </View>
      </View>

      <View className="mt-10">
        {running ? (
          <SecondaryButton label="Stop" onPress={stop} />
        ) : (
          <PrimaryButton label="Start" onPress={() => start(pattern)} />
        )}
      </View>

      <View className="mt-10">
        <SectionTitle>Pattern</SectionTitle>
        <View className="mt-3" accessibilityRole="radiogroup">
          {PATTERNS.map((option) => {
            const selected = pattern.id === option.id;
            return (
              <Pressable
                key={option.id}
                className={`mb-3 rounded-2xl p-4 active:bg-bg-overlay ${
                  selected ? 'border border-accent bg-bg-overlay' : 'bg-bg-raised'
                }`}
                onPress={() => choose(option)}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={`${option.name}. ${option.description}`}
              >
                <Body>{option.name}</Body>
                <Caption className="mt-1">{option.description}</Caption>
              </Pressable>
            );
          })}
        </View>
      </View>
    </ScreenScroll>
  );
}
