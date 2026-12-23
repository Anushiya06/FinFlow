import { ReactNode } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { radius, space, useTheme } from '../theme';

export function Screen({ children }: { children: ReactNode }) {
  const t = useTheme();
  return <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 96 }}>{children}</ScrollView>;
}
export function Card({ children }: { children: ReactNode }) {
  const t = useTheme();
  return <View style={{ backgroundColor: t.card, borderRadius: radius.lg, padding: space.lg, gap: 10, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 3 }}>{children}</View>;
}
export function T({ children, size = 15, bold, muted, color }: { children: ReactNode; size?: number; bold?: boolean; muted?: boolean; color?: string }) {
  const t = useTheme();
  return <Text style={{ fontSize: size, fontWeight: bold ? '700' : '400', color: color ?? (muted ? t.muted : t.text) }}>{children}</Text>;
}
export function Bar({ ratio, color }: { ratio: number; color: string }) {
  const t = useTheme();
  return <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(Math.min(1, ratio) * 100) }} style={{ height: 10, borderRadius: 5, backgroundColor: t.bg }}>
    <View style={{ height: 10, borderRadius: 5, width: `${Math.min(1, ratio) * 100}%`, backgroundColor: color }} />
  </View>;
}
export function Button({ label, onPress, off }: { label: string; onPress: () => void; off?: boolean }) {
  const t = useTheme();
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!off }} disabled={off} onPress={onPress} style={{ backgroundColor: t.primary, opacity: off ? 0.4 : 1, padding: 16, borderRadius: 14, alignItems: 'center' }}>
    <T bold color={t.bg}>{label}</T>
  </Pressable>;
}
export function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const t = useTheme();
  return <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} onPress={onPress} style={{ paddingVertical: 10, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1.5, borderColor: t.primary, backgroundColor: on ? t.primary : 'transparent' }}>
    <T color={on ? t.bg : t.text}>{label}</T>
  </Pressable>;
}
