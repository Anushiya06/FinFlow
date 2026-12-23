import { Bar, Card, Screen, T } from '../../shared/ui/ui';
import { useStore } from '../../store';
import { useTheme } from '../../shared/theme';
import { inr, limitColor } from '../../utils';

export default function Categories() {
  const t = useTheme();
  const { categories, income } = useStore();
  return <Screen>
    <Card><T muted>Money left to allocate</T><T size={30} bold>{inr(income - categories.reduce((s, c) => s + c.limit, 0))}</T></Card>
    {categories.map(c => <Card key={c.id}>
      <T bold>{c.emoji} {c.name}</T>
      <Bar ratio={c.spent / c.limit} color={t[limitColor(c.spent / c.limit)]} />
      <T muted>{inr(c.limit - c.spent)} left of {inr(c.limit)}</T>
    </Card>)}
  </Screen>;
}
