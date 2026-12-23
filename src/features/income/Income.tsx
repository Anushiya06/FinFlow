import { useState } from 'react';
import Field from '../../shared/ui/Field';
import { Button, Card, T } from '../../shared/ui/ui';
import { useStore } from '../../store';
import { inr } from '../../utils';
import { parseRupees } from '../../shared/domain/money';

export default function Income() {
  const { income, received, addIncome } = useStore();
  const [v, setV] = useState('');
  return <><Card><T muted>Monthly income</T><T size={30} bold>{inr(income)}</T><T muted>Received this month: {inr(received)}</T>
    <Field value={v} onChangeText={setV} keyboardType="number-pad" placeholder="Money received (₹)" />
    <Button off={!parseRupees(v)} label="Record money received" onPress={() => { void addIncome(parseRupees(v) ?? 0); setV(''); }} /></Card>
    <Card><T bold>Split my income</T>{([['Fixed', .5], ['Invest', .1], ['Save', .1], ['Guilt-free', .3]] as const).map(([n, p]) => <T key={n}>{n} {p * 100}%: {inr(income * p)}</T>)}</Card></>;
}
