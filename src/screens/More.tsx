import { useState } from 'react';
import { View } from 'react-native';
import Field from '../components/Field';
import { Bar, Button, Card, Chip, Screen, T } from '../components/ui';
import { useStore } from '../store';
import { useTheme } from '../theme';
import { inr } from '../utils';

function Income() {
  const { income, addIncome } = useStore();
  const [v, setV] = useState('');
  return <><Card><T muted>Monthly income</T><T size={30} bold>{inr(income)}</T>
    <Field value={v} onChangeText={setV} keyboardType="number-pad" placeholder="Add income (₹)" />
    <Button off={!(Number(v) > 0)} label="Add income" onPress={() => { addIncome(Number(v)); setV(''); }} /></Card>
    <Card><T bold>Split my income</T>{([['Fixed', .5], ['Invest', .1], ['Save', .1], ['Guilt-free', .3]] as const).map(([n, p]) => <T key={n}>{n} {p * 100}%: {inr(income * p)}</T>)}</Card></>;
}

function Calc() {
  const t = useTheme();
  const [p, setP] = useState('10000'), [r, setR] = useState('8'), [y, setY] = useState('5');
  const years = Math.min(40, Math.max(1, Math.round(Number(y)) || 1));
  const value = (n: number) => Number(p) * Math.pow(1 + Number(r) / 100, n);
  const step = Math.ceil(years / 8);
  return <Card><T bold>Growth calculator</T>
    <T muted>Amount (₹)</T><Field value={p} onChangeText={setP} keyboardType="numeric" />
    <T muted>Yearly rate (%)</T><Field value={r} onChangeText={setR} keyboardType="numeric" />
    <T muted>Years</T><Field value={y} onChangeText={setY} keyboardType="numeric" />
    {Number(r) > 15 && <T color={t.red}>This rate is unrealistically high.</T>}
    <T size={28} bold>{inr(value(years))}</T>
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 120, gap: 6 }}>
      {Array.from({ length: Math.ceil(years / step) }, (_, i) => Math.min(years, (i + 1) * step)).map(n =>
        <View key={n} style={{ flex: 1, height: 120 * value(n) / (value(years) || 1), backgroundColor: t.primary, borderRadius: 6 }} />)}
    </View></Card>;
}

function Rewards() {
  const t = useTheme();
  const { streak, xp, noSpend } = useStore();
  return <><Card><T size={40}>🔥</T><T size={26} bold>{streak}-day streak</T><Button label="No spend today" onPress={noSpend} /></Card>
    <Card><T bold>🏅 7-day streak</T><Bar ratio={streak / 7} color={t.gold} /><T muted>{streak >= 7 ? 'Earned!' : `${7 - streak} days to go`}</T></Card>
    <Card><T bold>⭐ Level {Math.floor(xp / 200) + 1}</T><Bar ratio={(xp % 200) / 200} color={t.primary} /></Card></>;
}

function Wishlist() {
  const { wishes, wish, resolve } = useStore();
  const [name, setName] = useState(''), [amt, setAmt] = useState('');
  return <><Card><T bold>⏳ Cooling-off list</T>
    <Field value={name} onChangeText={setName} placeholder="What do you want?" />
    <Field value={amt} onChangeText={setAmt} keyboardType="number-pad" placeholder="Price (₹)" />
    <Button off={!name || !(Number(amt) > 0)} label="Wait 24 hours" onPress={() => { wish(name, Number(amt)); setName(''); setAmt(''); }} /></Card>
    {wishes.map(w => { const h = Math.ceil((w.at + 864e5 - Date.now()) / 36e5); return <Card key={w.id}>
      <T bold>{w.name}: {inr(w.amount)}</T><T muted>{h > 0 ? `${h} hours left` : 'Still want it?'}</T>
      <Button label="Skip it (+50 XP)" onPress={() => resolve(w.id, true)} />
      {h <= 0 && <Button label="I still want it" onPress={() => resolve(w.id, false)} />}
    </Card>; })}</>;
}

function Assistant() {
  const { categories } = useStore();
  const [reply, setReply] = useState('Hi! Pick a question.');
  const left = categories.filter(c => c.fun).reduce((s, c) => s + c.limit - c.spent, 0);
  const top = [...categories].sort((a, b) => b.spent - a.spent)[0];
  return <Card><T size={32}>🤖</T><T>{reply}</T>
    <Chip label="Review my month" on={false} onPress={() => setReply(`Your biggest category is ${top.name} at ${inr(top.spent)}.`)} />
    <Chip label="Can I afford this?" on={false} onPress={() => setReply(`You have ${inr(Math.max(0, left))} of guilt-free money left this month.`)} />
  </Card>;
}

const pages = { Income, Calculator: Calc, Rewards, Wishlist, Assistant };
export default function More() {
  const [page, setPage] = useState<keyof typeof pages>('Income');
  const Page = pages[page];
  return <Screen>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{(Object.keys(pages) as (keyof typeof pages)[]).map(k => <Chip key={k} label={k} on={k === page} onPress={() => setPage(k)} />)}</View>
    <Page />
  </Screen>;
}
