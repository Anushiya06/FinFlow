import { useState } from 'react';
import { View } from 'react-native';
import Field from '../../shared/ui/Field';
import { Card, T } from '../../shared/ui/ui';
import { useTheme } from '../../shared/theme';
import { inr } from '../../utils';

export default function Calc() {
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
    <T size={28} bold>{inr(value(years) * 100)}</T>
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 120, gap: 6 }}>
      {Array.from({ length: Math.ceil(years / step) }, (_, i) => Math.min(years, (i + 1) * step)).map(n =>
        <View key={n} style={{ flex: 1, height: 120 * value(n) / (value(years) || 1), backgroundColor: t.primary, borderRadius: 6 }} />)}
    </View></Card>;
}
