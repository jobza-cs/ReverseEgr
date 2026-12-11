import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

export const C = {
  night: '#1E1638',
  plum: '#3A1F5C',
  berry: '#7A2E6E',
  sunset: '#F0844B',
  gold: '#F7C25A',
  pink: '#E8487D',
  cream: '#FBF3E8',
  paper: '#FFFFFF',
  ink: '#1F2A44',
  muted: '#7A7489',
  line: '#EADFD0',
  green: '#3FB37F',
};

// Night sky fading into a sunrise, used behind the onboarding.
export const SKY = [C.night, C.plum, C.berry, C.sunset] as const;

export function haptic(kind: 'tap' | 'success' = 'tap') {
  if (Platform.OS === 'web') return;
  if (kind === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  else Haptics.selectionAsync().catch(() => {});
}

export function Sky({ children, style }: { children?: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <LinearGradient colors={SKY} locations={[0, 0.45, 0.78, 1]} style={[{ flex: 1 }, style]}>
      {children}
    </LinearGradient>
  );
}

export function Button({
  title, onPress, disabled, variant = 'primary', style,
}: { title: string; onPress: () => void; disabled?: boolean; variant?: 'primary' | 'light' | 'ghost'; style?: StyleProp<ViewStyle> }) {
  const bg = variant === 'primary' ? C.pink : variant === 'light' ? C.paper : 'transparent';
  const fg = variant === 'primary' ? '#fff' : variant === 'light' ? C.ink : '#fff';
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={() => { haptic(); onPress(); }}
      style={({ pressed }) => [
        styles.btn,
        { backgroundColor: bg, opacity: disabled ? 0.4 : pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] },
        variant === 'ghost' && { borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.5)' },
        style,
      ]}>
      <Text style={[styles.btnText, { color: fg }]}>{title}</Text>
    </Pressable>
  );
}

export function Progress({ value, color = C.gold, track = 'rgba(255,255,255,0.2)' }: { value: number; color?: string; track?: string }) {
  return (
    <View style={[styles.track, { backgroundColor: track }]}>
      <View style={[styles.fill, { width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%`, backgroundColor: color }]} />
    </View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  btn: { height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  btnText: { fontSize: 17, fontWeight: '700', letterSpacing: 0.3 },
  track: { height: 6, borderRadius: 3, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3 },
  card: {
    backgroundColor: C.paper, borderRadius: 22, padding: 18,
    shadowColor: '#3A1F5C', shadowOpacity: 0.08, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 2,
  },
});
