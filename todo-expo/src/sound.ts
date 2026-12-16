import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';

let nativePlayer: AudioPlayer | null = null;

function getNativePlayer(): AudioPlayer | null {
  if (Platform.OS === 'web') return null;
  if (!nativePlayer) {
    try {
      nativePlayer = createAudioPlayer(require('../assets/complete.wav'));
    } catch {
      nativePlayer = null;
    }
  }
  return nativePlayer;
}

/** Play a subtle completion chime + haptic feedback on iOS/Android & Web. */
export function playCompleteChime(enabled: boolean): void {
  if (Platform.OS !== 'web') {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    if (!enabled) return;
    const player = getNativePlayer();
    if (player) {
      try {
        void player.seekTo(0).then(() => player.play());
      } catch {
        // Ignore audio errors
      }
    }
    return;
  }

  if (!enabled) return;
  if (typeof window !== 'undefined') {
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const now = ctx.currentTime;
      [659.25, 880].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.06);
        gain.gain.setValueAtTime(0.08, now + i * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.06);
        osc.stop(now + i * 0.06 + 0.2);
      });
    } catch {
      // Ignore audio context restrictions
    }
  }
}
