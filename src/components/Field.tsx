import { TextInput, TextInputProps } from 'react-native';
import { useTheme } from '../theme';
export default function Field(p: TextInputProps) {
  const t = useTheme();
  return <TextInput placeholderTextColor={t.muted} {...p} style={{ backgroundColor: t.bg, color: t.text, padding: 14, borderRadius: 12, fontSize: 16 }} />;
}
