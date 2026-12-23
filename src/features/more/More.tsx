import { useState } from 'react';
import { View } from 'react-native';
import { flags } from '../../shared/flags';
import { Chip, Screen } from '../../shared/ui/ui';
import Assistant from '../assistant/Assistant';
import Calc from '../calculator/Calc';
import Income from '../income/Income';
import Rewards from '../rewards/Rewards';
import Wishlist from '../wishlist/Wishlist';

const pages = { Income, Calculator: Calc, Rewards, Wishlist, ...(flags.assistant ? { Assistant } : {}) };

export default function More() {
  const [page, setPage] = useState('Income');
  const Page = pages[page as keyof typeof pages] ?? Income;
  return (
    <Screen>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {Object.keys(pages).map((k) => <Chip key={k} label={k} on={k === page} onPress={() => setPage(k)} />)}
      </View>
      <Page />
    </Screen>
  );
}
