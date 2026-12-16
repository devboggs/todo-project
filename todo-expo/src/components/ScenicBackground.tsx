import React, { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient as SvgGrad, Path, Rect, Stop } from 'react-native-svg';
import { findScenicTheme } from '../theme';

interface Props {
  accentHex?: string;
  darkMode?: boolean;
  children?: React.ReactNode;
}

/**
 * Renders the layered TidyDay dawn-horizon SVG (3-stop gradient + sun glow + two rolling hills)
 * behind its children. Adapts cleanly in Dark Mode.
 */
export function ScenicBackground({ accentHex, darkMode = false, children }: Props) {
  const uid = useId().replace(/:/g, '');
  const theme = findScenicTheme(accentHex);
  const stops = darkMode ? (['#12151c', '#181e2a', '#1f2838'] as const) : theme.stops;
  const sunOpacity = darkMode ? 0.16 : 0.46;
  const hill1 = darkMode ? 'rgba(0,0,0,0.32)' : theme.hill1;
  const hill2 = darkMode ? 'rgba(0,0,0,0.48)' : theme.hill2;

  return (
    <View style={s.flex}>
      <Svg
        viewBox="0 0 320 660"
        preserveAspectRatio="none"
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      >
        <Defs>
          <SvgGrad id={`sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={stops[0]} />
            <Stop offset="52%" stopColor={stops[1]} />
            <Stop offset="100%" stopColor={stops[2]} />
          </SvgGrad>
        </Defs>
        <Rect width="320" height="660" fill={`url(#sky-${uid})`} />
        <Circle cx="248" cy="138" r="44" fill={theme.sun} opacity={sunOpacity} />
        <Path d="M0 440 Q95 390 190 435 T320 420 L320 660 L0 660 Z" fill={hill1} />
        <Path d="M0 510 Q120 470 230 505 T320 495 L320 660 L0 660 Z" fill={hill2} />
      </Svg>
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
});
