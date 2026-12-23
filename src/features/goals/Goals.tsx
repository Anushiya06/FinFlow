import { useState } from 'react';
import Field from '../../shared/ui/Field';
import { Bar, Button, Card, Screen, T } from '../../shared/ui/ui';
import { useStore } from '../../store';
import { useTheme } from '../../shared/theme';
import { inr } from '../../utils';
import { parseRupees } from '../../shared/domain/money';

export default function Goals() {
  const t = useTheme();
  const { goals, sweep, left } = useStore();
  const [amt, setAmt] = useState('');
  const paise = parseRupees(amt) ?? 0;
  return <Screen>
    {goals.map(g => <Card key={g.id}><T bold>{g.name}</T><Bar ratio={g.saved / g.target} color={t.primary} /><T muted>{inr(g.saved)} of {inr(g.target)}</T></Card>)}
    <Card><T bold>🧹 Month-end sweep</T><T muted>Left this month: {inr(left)}. Record money received under More first.</T>
      <Field value={amt} onChangeText={setAmt} keyboardType="number-pad" placeholder="Leftover amount (₹)" />
      <Button off={!paise || paise > left} label="Sweep to emergency fund" onPress={() => { void sweep(paise); setAmt(''); }} />
    </Card>
  </Screen>;
}
