import { Bar, Button, Card, T } from '../../shared/ui/ui';
import { useStore } from '../../store';
import { useTheme } from '../../shared/theme';

export default function Rewards() {
  const t = useTheme();
  const { streak, xp, noSpend } = useStore();
  return <><Card><T size={40}>🔥</T><T size={26} bold>{streak}-day streak</T><Button label="No spend today" onPress={noSpend} /></Card>
    <Card><T bold>🏅 7-day streak</T><Bar ratio={streak / 7} color={t.gold} /><T muted>{streak >= 7 ? 'Earned!' : `${7 - streak} days to go`}</T></Card>
    <Card><T bold>⭐ Level {Math.floor(xp / 200) + 1}</T><Bar ratio={(xp % 200) / 200} color={t.primary} /></Card></>;
}
