import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, LayoutChangeEvent, PanResponder, StyleSheet, Text, View } from 'react-native';

export interface RangeSliderProps {
  mode?: 'range';
  value: number;
  min: number;
  max: number;
  step?: number;
  accent?: string;
  trackColor?: string;
  thumbColor?: string;
  onChange: (next: number) => void;
}

export interface SwipeActionProps {
  mode: 'swipe';
  label?: string;
  leftLabel?: string;
  rightLabel?: string;
  accent?: string;
  trackColor?: string;
  textColor?: string;
  thresholdRatio?: number;
  onSwipeRight?: () => void;
  onSwipeLeft?: () => void;
}

export type SwipeSliderProps = RangeSliderProps | SwipeActionProps;

const THUMB = 28;

/**
 * Reusable slider / swipe control:
 * - mode="range": continuous value slider (e.g. 10 MB – 1 GB attachment limit in Settings).
 * - mode="swipe": iPhone slide-to-unlock / Tinder-style bidirectional swipe (right = complete/yes, left = incomplete/no).
 */
export function SwipeSlider(props: SwipeSliderProps) {
  const [width, setWidth] = useState(0);
  const maxTravel = Math.max(0, width - THUMB);

  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  if (props.mode === 'swipe') {
    return <SwipeActionTrack {...props} width={width} maxTravel={maxTravel} onLayout={onLayout} />;
  }
  return <RangeTrack {...props} width={width} maxTravel={maxTravel} onLayout={onLayout} />;
}

function RangeTrack({
  value, min, max, step = 1, accent = '#2564cf', trackColor = '#d8d7d5', thumbColor = '#ffffff',
  onChange, maxTravel, onLayout,
}: RangeSliderProps & { width: number; maxTravel: number; onLayout: (e: LayoutChangeEvent) => void }) {
  const startX = useRef(0);
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  const ratio = max > min ? (clamp(value) - min) / (max - min) : 0;
  const thumbX = ratio * maxTravel;

  const commitX = (x: number) => {
    if (maxTravel <= 0) return;
    const r = Math.min(1, Math.max(0, x / maxTravel));
    const raw = min + r * (max - min);
    const snapped = Math.round(raw / step) * step;
    onChange(clamp(snapped));
  };

  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: () => { startX.current = thumbX; },
        onPanResponderMove: (_e, g) => commitX(startX.current + g.dx),
        onPanResponderRelease: (_e, g) => commitX(startX.current + g.dx),
      }),
    [maxTravel, thumbX, min, max, step]
  );

  return (
    <View style={s.rangeWrap} onLayout={onLayout} {...pan.panHandlers}>
      <View style={[s.track, { backgroundColor: trackColor }]}>
        <View style={[s.fill, { width: thumbX + THUMB / 2, backgroundColor: accent }]} />
      </View>
      <View style={[s.thumb, { left: thumbX, backgroundColor: thumbColor, borderColor: accent }]} />
    </View>
  );
}

function SwipeActionTrack({
  label = 'Slide to complete', leftLabel = 'Incomplete', rightLabel = 'Complete',
  accent = '#2564cf', trackColor = '#ecebe9', textColor = '#555555',
  thresholdRatio = 0.35, onSwipeRight, onSwipeLeft, width, onLayout,
}: SwipeActionProps & { width: number; maxTravel: number; onLayout: (e: LayoutChangeEvent) => void }) {
  const dragX = useRef(new Animated.Value(0)).current;
  const maxOffset = Math.max(40, (width - THUMB) / 2);

  useEffect(() => {
    dragX.setValue(0);
  }, [width]);

  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dx) > 4,
        onPanResponderMove: (_e, g) => {
          const clamped = Math.max(-maxOffset, Math.min(maxOffset, g.dx));
          dragX.setValue(clamped);
        },
        onPanResponderRelease: (_e, g) => {
          const trigger = maxOffset * thresholdRatio;
          if (g.dx >= trigger && onSwipeRight) onSwipeRight();
          else if (g.dx <= -trigger && onSwipeLeft) onSwipeLeft();
          Animated.spring(dragX, { toValue: 0, useNativeDriver: false }).start();
        },
      }),
    [maxOffset, thresholdRatio, onSwipeRight, onSwipeLeft]
  );

  const bgTint = dragX.interpolate({
    inputRange: [-maxOffset, 0, maxOffset],
    outputRange: ['#fde8ec', trackColor, '#e6f4ea'],
  });

  return (
    <Animated.View style={[s.swipeTrack, { backgroundColor: bgTint }]} onLayout={onLayout} {...pan.panHandlers}>
      <Text style={[s.swipeHint, { color: '#c4314b' }]}>{onSwipeLeft ? `‹ ${leftLabel}` : ''}</Text>
      <Text style={[s.swipeCenter, { color: textColor }]}>{label}</Text>
      <Text style={[s.swipeHint, { color: '#107c10' }]}>{onSwipeRight ? `${rightLabel} ›` : ''}</Text>
      <Animated.View style={[s.swipeKnob, { backgroundColor: accent, transform: [{ translateX: dragX }] }]} />
    </Animated.View>
  );
}

const s = StyleSheet.create({
  rangeWrap: { height: 36, justifyContent: 'center', position: 'relative' },
  track: { height: 6, borderRadius: 3, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3 },
  thumb: { position: 'absolute', width: THUMB, height: THUMB, borderRadius: THUMB / 2, borderWidth: 2, elevation: 2 },
  swipeTrack: { height: 48, borderRadius: 24, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', overflow: 'hidden' },
  swipeHint: { fontSize: 12, fontWeight: '600' },
  swipeCenter: { fontSize: 13, fontWeight: '500' },
  swipeKnob: { position: 'absolute', left: '50%', marginLeft: -18, width: 36, height: 36, borderRadius: 18, opacity: 0.9 },
});
