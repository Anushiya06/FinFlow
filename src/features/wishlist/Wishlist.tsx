import { useEffect, useState } from 'react';
import Field from '../../shared/ui/Field';
import { Button, Card, Chip, T } from '../../shared/ui/ui';
import { useStore } from '../../store';
import { inr } from '../../utils';
import { parseRupees } from '../../shared/domain/money';

export default function Wishlist() {
  const { wishes, wish, resolve, categories } = useStore();
  const [buying, setBuying] = useState('');
  const [name, setName] = useState(''), [amt, setAmt] = useState('');
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 30_000); return () => clearInterval(id); }, []);
  return <><Card><T bold>⏳ Cooling-off list</T>
    <Field value={name} onChangeText={setName} placeholder="What do you want?" />
    <Field value={amt} onChangeText={setAmt} keyboardType="number-pad" placeholder="Price (₹)" />
    <Button off={!name.trim() || !parseRupees(amt)} label="Wait 24 hours" onPress={() => { void wish(name, parseRupees(amt) ?? 0); setName(''); setAmt(''); }} /></Card>
    {wishes.map(w => { const h = Math.ceil((w.at + 864e5 - now) / 36e5); return <Card key={w.id}>
      <T bold>{w.name}: {inr(w.amount)}</T><T muted>{h > 0 ? `${h} hours left` : 'Still want it?'}</T>
      <Button label={h > 0 ? 'Skip it' : 'Skip it (+50 XP)'} onPress={() => resolve(w.id, true)} />
      {h <= 0 && <Button label="I still want it" onPress={() => setBuying(w.id)} />}
      {buying === w.id && categories.map(c => <Chip key={c.id} label={`${c.emoji} ${c.name}`} on={false} onPress={() => void resolve(w.id, false, c.id)} />)}
    </Card>; })}</>;
}
