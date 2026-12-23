import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Chip, T } from '../../shared/ui/ui';
import { useStore } from '../../store';
import { useTheme } from '../../shared/theme';
import { parseRupees } from '../../shared/domain/money';

const VALUES = ['Family', 'Travel', 'Health', 'Freedom', 'Learning', 'Security'];

export default function Onboarding() {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const finish = useStore(s => s.finish);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [income, setIncome] = useState('');
  const [adult, setAdult] = useState(false);
  const toggle = (v: string) => setPicked(p => p.includes(v) ? p.filter(x => x !== v) : p.length < 3 ? [...p, v] : p);
  const ok = step === 0 || (step === 1 ? picked.length === 3 : (parseRupees(income) ?? 0) >= 100000 && adult);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg, padding: 24, justifyContent: 'space-between' }}>
      <View style={{ flex: 1, justifyContent: 'center', gap: 16 }}>
        <T size={56}>{['🏦', '💛', '💰'][step]}</T>
        <T size={28} bold>{tr(`onboarding.title${step as 0 | 1 | 2}`)}</T>
        {step === 0 && <T muted>{tr('onboarding.intro')}</T>}
        {step === 1 && <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {VALUES.map(v => <Chip key={v} label={v} on={picked.includes(v)} onPress={() => toggle(v)} />)}
        </View>}
        {step === 2 && <TextInput value={income} onChangeText={setIncome} keyboardType="number-pad"
          style={{ fontSize: 36, color: t.text, borderBottomWidth: 2, borderColor: t.primary }} />}
        {step === 2 && <Chip label={tr('onboarding.adult')} on={adult} onPress={() => setAdult(!adult)} />}
        {step === 2 && <T muted>{tr('onboarding.minimum')}</T>}
      </View>
      <Button off={!ok} label={tr(step === 2 ? 'onboarding.create' : 'onboarding.next')} onPress={() => step < 2 ? setStep(step + 1) : void finish(parseRupees(income) ?? 0, picked)} />
    </SafeAreaView>
  );
}
