import { useMemo, useState } from 'react';
import { PanResponder, View, type LayoutChangeEvent } from 'react-native';

import { progressFraction, seekTarget, SKIP_SECONDS } from '@/player/player-math';

/**
 * The player's progress bar: drag or tap anywhere on it to move through the track.
 *
 * While a drag is in progress the bar follows the finger rather than the audio, so it does not
 * fight the position updates coming back from the player; the seek is sent on release.
 *
 * The bar itself is 4px (design §3) but the touch area is 44px tall, the minimum tap target.
 */

type Props = {
  positionSeconds: number;
  durationSeconds: number;
  onSeek: (seconds: number) => void;
};

export function Scrubber({ positionSeconds, durationSeconds, onSeek }: Props) {
  const [width, setWidth] = useState(0);
  const [dragFraction, setDragFraction] = useState<number | null>(null);

  // Rebuilt when the width, the track length or the handler changes — none of which can change
  // mid-drag, so a gesture is never interrupted. The moving position is deliberately not a
  // dependency: the handlers do not read it.
  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (event) => {
          setDragFraction(fractionAt(event.nativeEvent.locationX, width));
        },
        onPanResponderMove: (event) => {
          setDragFraction(fractionAt(event.nativeEvent.locationX, width));
        },
        onPanResponderRelease: (event) => {
          const fraction = fractionAt(event.nativeEvent.locationX, width);
          setDragFraction(null);
          onSeek(seekTarget(fraction, durationSeconds));
        },
        onPanResponderTerminate: () => setDragFraction(null),
      }),
    [width, durationSeconds, onSeek],
  );

  const fraction = dragFraction ?? progressFraction(positionSeconds, durationSeconds);
  const filled = `${Math.round(fraction * 100)}%`;

  return (
    <View
      className="h-11 justify-center"
      onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)}
      accessibilityRole="adjustable"
      accessibilityLabel="Playback position"
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(event) => {
        const step = event.nativeEvent.actionName === 'increment' ? SKIP_SECONDS : -SKIP_SECONDS;
        onSeek(positionSeconds + step);
      }}
      {...responder.panHandlers}
    >
      <View className="h-1 rounded-full bg-bg-overlay">
        <View className="h-1 rounded-full bg-accent" style={{ width: filled }} />
      </View>
      {/* The knob is positioned by the same percentage and pulled back by half its width. */}
      <View
        className="absolute h-3 w-3 rounded-full bg-accent-soft"
        style={{ left: filled, marginLeft: -6 }}
      />
    </View>
  );
}

function fractionAt(x: number, width: number): number {
  if (!Number.isFinite(x) || width <= 0) return 0;
  return Math.min(1, Math.max(0, x / width));
}
