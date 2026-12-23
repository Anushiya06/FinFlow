import { Bar, Card, Screen, T } from '../components/ui';
import { useStore } from '../store';
import { useTheme } from '../theme';
import { inr, lifeHours } from '../utils';

export default function Insights() {
  const t = useTheme();
  const { categories, expenses, income } = useStore();
  const total = categories.reduce((s, c) => s + c.spent, 0);
  return <Screen>
    <Card><T muted>Spent this month</T><T size={30} bold>{inr(total)}</T><T muted>{Math.round(lifeHours(total, income))} work hours</T></Card>
    <Card><T bold>By category</T>{categories.map(c => <Card key={c.id}>
      <T>{c.emoji} {c.name}: {Math.round(c.spent / total * 100)}%</T><Bar ratio={c.spent / total} color={t.primary} />
    </Card>)}</Card>
    <Card><T bold>Tagged today</T>{(['need', 'joy', 'regret'] as const).map(x => <T key={x}>{x}: {expenses.filter(e => e.tag === x).length}</T>)}</Card>
  </Screen>;
}
