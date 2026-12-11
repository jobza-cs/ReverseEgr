import { Tabs } from 'expo-router/js-tabs';
import { Text } from 'react-native';

import { C } from '@/components/ui';

const icon = (emoji: string) =>
  function TabIcon({ focused }: { focused: boolean }) {
    return <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.45 }}>{emoji}</Text>;
  };

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.berry,
        tabBarInactiveTintColor: C.muted,
        tabBarStyle: { backgroundColor: '#fff', borderTopColor: C.line, height: 84, paddingTop: 8 },
        tabBarLabelStyle: { fontWeight: '700', fontSize: 11 },
      }}>
      <Tabs.Screen name="today" options={{ title: 'Today', tabBarIcon: icon('🌅') }} />
      <Tabs.Screen name="journey" options={{ title: 'Journey', tabBarIcon: icon('🗺️') }} />
      <Tabs.Screen name="habits" options={{ title: 'Habits', tabBarIcon: icon('📚') }} />
      <Tabs.Screen name="me" options={{ title: 'Me', tabBarIcon: icon('🙂') }} />
    </Tabs>
  );
}
