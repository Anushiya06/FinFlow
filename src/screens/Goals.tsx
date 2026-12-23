import { useState } from 'react';
import Field from '../components/Field';
import { Bar, Button, Card, Chip, Screen, T } from '../components/ui';
import { useStore } from '../store';
import { useTheme } from '../theme';
import { inr } from '../utils';

export default function Goals() {
  const t = useTheme();
  const { goals, sweep } = useStore();
  const [amt, setAmt] = useState('');
  const [ok, setOk] = useState(false);
  return <Screen>
    {goals.map(g => <Card key={g.id}><T bold>{g.name}</T><Bar ratio={g.saved / g.target} color={t.primary} /><T muted>{inr(g.saved)} of {inr(g.target)}</T></Card>)}
    <Card><T bold>🧹 Month-end sweep</T><T muted>Emergency fund comes first.</T>
      <Field value={amt} onChangeText={setAmt} keyboardType="number-pad" placeholder="Leftover amount (₹)" />
      <Chip label="I can leave this untouched" on={ok} onPress={() => setOk(!ok)} />
      <Button off={!ok || !(Number(amt) > 0)} label="Sweep to emergency fund" onPress={() => { sweep(Number(amt)); setAmt(''); setOk(false); }} />
    </Card>
  </Screen>;
}
