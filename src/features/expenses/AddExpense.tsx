import { useState } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Chip, T } from '../../shared/ui/ui';
import { Tag, useStore } from '../../store';
import { useTheme } from '../../shared/theme';
import { lifeHours } from '../../utils';

export default function AddExpense({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const t = useTheme();
  const { categories, income, add } = useStore();
  const insets = useSafeAreaInsets();
  const [amount, setAmount] = useState('');
  const [cat, setCat] = useState('');
  const [tag, setTag] = useState<Tag>();
  const n = Number(amount);
  const chosen = cat || categories[0]?.id || '';
  const fun = categories.find(c => c.id === chosen)?.fun || n > 500;
  const close = () => { setAmount(''); setTag(undefined); onClose(); };
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={close}>
      <Pressable style={{ flex: 1, backgroundColor: '#0006' }} onPress={close} />
      <ScrollView style={{ flexGrow: 0, maxHeight: '85%', backgroundColor: t.card, borderTopLeftRadius: 24, borderTopRightRadius: 24 }} contentContainerStyle={{ padding: 20, gap: 12, paddingBottom: 20 + insets.bottom }}>
        <T size={36} bold>₹{amount || '0'}</T>
        {n > 0 && <T muted>About {lifeHours(n * 100, income).toFixed(1)} work hours</T>}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {categories.map(c => <Chip key={c.id} label={`${c.emoji} ${c.name}`} on={chosen === c.id} onPress={() => setCat(c.id)} />)}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', '⌫'].map(k =>
            <Pressable key={k} accessibilityRole="button" accessibilityLabel={k === '⌫' ? 'Delete digit' : k} onPress={() => setAmount(a => k === '⌫' ? a.slice(0, -1) : (a + k).replace(/^0+/, '').slice(0, 7))} style={{ width: '33.3%', padding: 12, alignItems: 'center' }}>
              <T size={24}>{k}</T>
            </Pressable>)}
        </View>
        {fun && <View style={{ flexDirection: 'row', gap: 8 }}>
          {(['need', 'joy', 'regret'] as Tag[]).map(x => <Chip key={x} label={x} on={tag === x} onPress={() => setTag(tag === x ? undefined : x)} />)}
        </View>}
        {tag === 'regret' && <T>No worries. Noticing it is a win. 15 coins will leave the vault.</T>}
        <Button off={!n} label="Save expense" onPress={() => { void add(n * 100, chosen, fun ? tag : 'need'); close(); }} />
      </ScrollView>
    </Modal>
  );
}
