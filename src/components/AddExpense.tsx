import { useState } from 'react';
import { Modal, Pressable, View } from 'react-native';
import { Button, Chip, T } from './ui';
import { Tag, useStore } from '../store';
import { useTheme } from '../theme';
import { lifeHours } from '../utils';

export default function AddExpense({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const t = useTheme();
  const { categories, income, add } = useStore();
  const [amount, setAmount] = useState('');
  const [cat, setCat] = useState('out');
  const [tag, setTag] = useState<Tag>();
  const n = Number(amount);
  const fun = categories.find(c => c.id === cat)?.fun || n > 500;
  const close = () => { setAmount(''); setTag(undefined); onClose(); };
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={close}>
      <Pressable style={{ flex: 1, backgroundColor: '#0006' }} onPress={close} />
      <View style={{ backgroundColor: t.card, padding: 20, gap: 12, borderTopLeftRadius: 24, borderTopRightRadius: 24 }}>
        <T size={36} bold>₹{amount || '0'}</T>
        {n > 0 && <T muted>About {lifeHours(n, income).toFixed(1)} work hours</T>}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {categories.map(c => <Chip key={c.id} label={`${c.emoji} ${c.name}`} on={cat === c.id} onPress={() => setCat(c.id)} />)}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', '⌫'].map(k =>
            <Pressable key={k} onPress={() => setAmount(a => k === '⌫' ? a.slice(0, -1) : (a + k).replace(/^0+/, '').slice(0, 7))} style={{ width: '33.3%', padding: 12, alignItems: 'center' }}>
              <T size={24}>{k}</T>
            </Pressable>)}
        </View>
        {fun && <View style={{ flexDirection: 'row', gap: 8 }}>
          {(['need', 'joy', 'regret'] as Tag[]).map(x => <Chip key={x} label={x} on={tag === x} onPress={() => setTag(tag === x ? undefined : x)} />)}
        </View>}
        {tag === 'regret' && <T>No worries. Noticing it is a win. 15 coins will leave the vault.</T>}
        <Button off={!n} label="Save expense" onPress={() => { add(n, cat, fun ? tag : 'need'); close(); }} />
      </View>
    </Modal>
  );
}
