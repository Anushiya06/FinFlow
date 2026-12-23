import { Pressable, View } from 'react-native';
import { Bar, Card, Screen, T } from '../components/ui';
import { useStore } from '../store';
import { useTheme } from '../theme';
import { daysLeft, inr, limitColor } from '../utils';

export default function Home({ onAdd }: { onAdd: () => void }) {
  const t = useTheme();
  const { coins, streak, xp, categories } = useStore();
  const left = categories.filter(c => c.fun).reduce((s, c) => s + c.limit - c.spent, 0);
  const health = Math.round(categories.filter(c => c.spent <= c.limit).length / categories.length * 100);
  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <View style={{ backgroundColor: '#0B4F4C', borderRadius: 28, padding: 24, alignItems: 'center', gap: 8, borderWidth: 6, borderColor: t.gold }}>
          <T size={44}>🪙</T>
          <T size={40} bold color="#FFFFFF">{String(coins)}</T>
          <T color="#CFE9E6">Wealth Vault, {health}% healthy</T>
          <View style={{ width: '100%' }}><Bar ratio={health / 100} color={t.gold} /></View>
        </View>
        <Card><T bold>🔥 {streak}-day streak</T><T muted>Level {Math.floor(xp / 200) + 1}, {xp % 200}/200 XP</T><Bar ratio={(xp % 200) / 200} color={t.primary} /></Card>
        <Card><T muted>Safe to spend today</T><T size={32} bold>{inr(Math.max(0, left) / daysLeft())}</T></Card>
        <Card>{categories.map(c => <View key={c.id} style={{ gap: 4 }}>
          <T>{c.emoji} {c.name}: {inr(c.spent)} of {inr(c.limit)}</T>
          <Bar ratio={c.spent / c.limit} color={t[limitColor(c.spent / c.limit)]} />
        </View>)}</Card>
        <Card><T bold>💡 Think in hours</T><T muted>Before a big buy, ask how many work hours it costs you.</T></Card>
      </Screen>
      <Pressable accessibilityLabel="Add expense" onPress={onAdd} style={{ position: 'absolute', right: 20, bottom: 20, width: 64, height: 64, borderRadius: 32, backgroundColor: t.gold, alignItems: 'center', justifyContent: 'center' }}>
        <T size={34} color="#102A2E">+</T>
      </Pressable>
    </View>
  );
}
