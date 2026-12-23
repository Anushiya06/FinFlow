import { useState } from 'react';
import { Card, Chip, T } from '../../shared/ui/ui';
import { useStore } from '../../store';
import { inr } from '../../utils';

export default function Assistant() {
  const { categories } = useStore();
  const [reply, setReply] = useState('Hi! Pick a question.');
  const left = categories.filter(c => c.fun).reduce((s, c) => s + c.limit - c.spent, 0);
  const top = [...categories].sort((a, b) => b.spent - a.spent)[0];
  return <Card><T size={32}>🤖</T><T>{reply}</T>
    <Chip label="Review my month" on={false} onPress={() => setReply(`Your biggest category is ${top.name} at ${inr(top.spent)}.`)} />
    <Chip label="Can I afford this?" on={false} onPress={() => setReply(`You have ${inr(Math.max(0, left))} of guilt-free money left this month.`)} />
  </Card>;
}
