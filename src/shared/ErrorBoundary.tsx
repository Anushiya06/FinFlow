import { Component, ErrorInfo, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import i18n from './i18n';

type Props = { children: ReactNode; onError?: (error: Error, info: ErrorInfo) => void };

export class ErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    this.props.onError?.(error, info);
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <View style={s.box}>
        <Text style={s.title}>{i18n.t('error.title')}</Text>
        <Text style={s.body}>{i18n.t('error.body')}</Text>
        <Pressable accessibilityRole="button" style={s.button} onPress={() => this.setState({ failed: false })}>
          <Text style={s.label}>{i18n.t('error.retry')}</Text>
        </Pressable>
      </View>
    );
  }
}

const s = StyleSheet.create({
  box: { flex: 1, justifyContent: 'center', padding: 24, gap: 12, backgroundColor: '#EEF4F3' },
  title: { fontSize: 22, fontWeight: '700', color: '#102A2E' },
  body: { fontSize: 16, color: '#102A2E' },
  button: { padding: 16, borderRadius: 14, alignItems: 'center', backgroundColor: '#0B6E69' },
  label: { color: '#FFFFFF', fontWeight: '700' },
});
