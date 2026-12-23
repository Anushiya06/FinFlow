import { ReactNode, useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import i18n from '../shared/i18n';
import { openAppDatabase, resetDatabase } from './open';
import { DbError } from './secure';

type Problem = 'no_cipher' | 'key_lost' | 'other';

export function DatabaseGate({ children }: { children: ReactNode }) {
  const [state, setState] = useState<'loading' | 'ready' | Problem>('loading');
  const [confirming, setConfirming] = useState(false);
  const open = useCallback(
    () =>
      openAppDatabase().then(
        () => setState('ready'),
        (e) => setState(e instanceof DbError ? e.code : 'other'),
      ),
    [],
  );
  useEffect(() => {
    void open();
  }, [open]);

  if (state === 'ready') return children;
  if (state === 'loading') return <ActivityIndicator style={s.box} accessibilityLabel={i18n.t('db.opening')} />;

  const button = (label: string, onPress: () => void) => (
    <Pressable accessibilityRole="button" style={s.button} onPress={onPress}>
      <Text style={s.label}>{label}</Text>
    </Pressable>
  );
  return (
    <View style={s.box}>
      <Text style={s.body}>{i18n.t(`db.${state}`)}</Text>
      {button(i18n.t('error.retry'), () => void open())}
      {state === 'key_lost' &&
        button(i18n.t(confirming ? 'db.confirm' : 'db.erase'), () => {
          if (!confirming) return setConfirming(true);
          void resetDatabase().then(open);
        })}
    </View>
  );
}

const s = StyleSheet.create({
  box: { flex: 1, justifyContent: 'center', padding: 24, gap: 12, backgroundColor: '#EEF4F3' },
  body: { fontSize: 16, color: '#102A2E' },
  button: { padding: 16, borderRadius: 14, alignItems: 'center', backgroundColor: '#0B6E69' },
  label: { color: '#FFFFFF', fontWeight: '700' },
});
