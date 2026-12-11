import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { C } from '@/components/ui';
import { StoreProvider, useStore } from '@/lib/store';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <Navigator />
      </StoreProvider>
    </SafeAreaProvider>
  );
}

function Navigator() {
  const { state, loaded } = useStore();
  useEffect(() => {
    if (loaded) SplashScreen.hideAsync().catch(() => {});
  }, [loaded]);
  if (!loaded) return null;

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.cream } }}>
        <Stack.Protected guard={!state.onboarded}>
          <Stack.Screen name="onboarding" options={{ contentStyle: { backgroundColor: C.night } }} />
          <Stack.Screen name="plan" options={{ contentStyle: { backgroundColor: C.night }, animation: 'fade' }} />
        </Stack.Protected>
        <Stack.Protected guard={state.onboarded}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="ritual" options={{ presentation: 'fullScreenModal', contentStyle: { backgroundColor: C.night } }} />
          <Stack.Screen name="step" options={{ presentation: 'modal' }} />
        </Stack.Protected>
        <Stack.Screen name="index" />
      </Stack>
    </>
  );
}
