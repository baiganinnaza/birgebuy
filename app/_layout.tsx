import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import {
  Spectral_600SemiBold,
  Spectral_700Bold,
} from '@expo-google-fonts/spectral';
import {
  GolosText_400Regular,
  GolosText_500Medium,
  GolosText_600SemiBold,
  GolosText_700Bold,
} from '@expo-google-fonts/golos-text';
import {
  Unbounded_700Bold,
} from '@expo-google-fonts/unbounded';
import { supabase } from '../src/lib/supabase';
import { useUserStore } from '../src/store/userStore';
import { useGroupStore } from '../src/store/groupStore';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const resetUser   = useUserStore((s) => s.resetDemo);
  const resetGroups = useGroupStore((s) => s.resetDemo);

  const [fontsLoaded, fontError] = useFonts({
    Spectral_600SemiBold,
    Spectral_700Bold,
    GolosText_400Regular,
    GolosText_500Medium,
    GolosText_600SemiBold,
    GolosText_700Bold,
    Unbounded_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        resetUser();
        resetGroups();
      }
    });
    return () => subscription.unsubscribe();
  }, [resetUser, resetGroups]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(onboarding)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="product/[id]" options={{ headerShown: true, title: 'Товар', headerBackTitle: 'Назад' }} />
        <Stack.Screen name="group/[id]" options={{ headerShown: true, title: 'Группа', headerBackTitle: 'Назад' }} />
      </Stack>
    </>
  );
}
