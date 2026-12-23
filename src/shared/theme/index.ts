import { useColorScheme } from 'react-native';
const light = { bg: '#EEF4F3', card: '#FFFFFF', text: '#102A2E', muted: '#5C7478', primary: '#0B6E69', gold: '#E8A917', green: '#2E9E5B', amber: '#D98E04', red: '#D64550' };
const dark: typeof light = { bg: '#0D1B1E', card: '#162A2E', text: '#EAF4F2', muted: '#93ABAE', primary: '#3CC2B5', gold: '#F4BF3A', green: '#4CC27C', amber: '#F0AC32', red: '#F0727B' };
export const useTheme = () => (useColorScheme() === 'dark' ? dark : light);
export const space = { sm: 8, md: 12, lg: 18 };
export const radius = { md: 14, lg: 22 };
