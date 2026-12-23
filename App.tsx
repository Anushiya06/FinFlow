import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ErrorBoundary } from './src/shared/ErrorBoundary';
import { DatabaseGate } from './src/db/DatabaseGate';
import './src/shared/i18n';
import { reportError, startReporting } from './src/shared/reporting';
import { useStore } from './src/store';
import { useTheme } from './src/shared/theme';
import Onboarding from './src/features/onboarding/Onboarding';
import Home from './src/features/home/Home';
import Categories from './src/features/budget/Categories';
import Goals from './src/features/goals/Goals';
import Insights from './src/features/insights/Insights';
import More from './src/features/more/More';
import AddExpense from './src/features/expenses/AddExpense';

startReporting();
const Tab = createBottomTabNavigator();
const icons: Record<string, string> = { Home: '🏦', Limits: '🎯', Goals: '🌱', Insights: '📊', More: '✨' };

function Root() {
  const t = useTheme();
  const { onboarded, ready, refresh } = useStore();
  const [adding, setAdding] = useState(false);
  useEffect(() => { void refresh(); }, [refresh]);
  if (!ready) return null;
  return (
    <SafeAreaProvider>
      {!onboarded ? <Onboarding /> : (
        <NavigationContainer>
          <Tab.Navigator screenOptions={({ route }) => ({
            headerStyle: { backgroundColor: t.bg }, headerTintColor: t.text,
            tabBarStyle: { backgroundColor: t.card }, tabBarActiveTintColor: t.primary,
            tabBarIcon: () => <Text style={{ fontSize: 20 }}>{icons[route.name]}</Text>,
          })}>
            <Tab.Screen name="Home">{() => <Home onAdd={() => setAdding(true)} />}</Tab.Screen>
            <Tab.Screen name="Limits" component={Categories} />
            <Tab.Screen name="Goals" component={Goals} />
            <Tab.Screen name="Insights" component={Insights} />
            <Tab.Screen name="More" component={More} />
          </Tab.Navigator>
          <AddExpense visible={adding} onClose={() => setAdding(false)} />
        </NavigationContainer>
      )}
    </SafeAreaProvider>
  );
}

export default function App() {
  return (
    <ErrorBoundary onError={reportError}>
      <DatabaseGate>
        <Root />
      </DatabaseGate>
    </ErrorBoundary>
  );
}
