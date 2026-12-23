import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Chip, T } from '../components/ui';
import { useStore } from '../store';
import { useTheme } from '../theme';

const VALUES = ['Family', 'Travel', 'Health', 'Freedom', 'Learning', 'Security'];

export default function Onboarding() {
  const t = useTheme();
  const finish = useStore(s => s.finish);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [income, setIncome] = useState('45000');
  const toggle = (v: string) => setPicked(p => p.includes(v) ? p.filter(x => x !== v) : p.length < 3 ? [...p, v] : p);
  const ok = step === 0 || (step === 1 ? picked.length === 3 : Number(income) > 0);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg, padding: 24, justifyContent: 'space-between' }}>
      <View style={{ flex: 1, justifyContent: 'center', gap: 16 }}>
        <T size={56}>{['🏦', '💛', '💰'][step]}</T>
        <T size={28} bold>{['Grow your Wealth Vault', 'Pick your top 3 values', 'Your monthly income'][step]}</T>
        {step === 0 && <T muted>Log daily, spend on what matters, and watch your coins pile up.</T>}
        {step === 1 && <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {VALUES.map(v => <Chip key={v} label={v} on={picked.includes(v)} onPress={() => toggle(v)} />)}
        </View>}
        {step === 2 && <TextInput value={income} onChangeText={setIncome} keyboardType="number-pad"
          style={{ fontSize: 36, color: t.text, borderBottomWidth: 2, borderColor: t.primary }} />}
      </View>
      <Button off={!ok} label={step === 2 ? 'Create my vault' : 'Next'} onPress={() => step < 2 ? setStep(step + 1) : finish(Number(income), picked)} />
    </SafeAreaView>
  );
}
