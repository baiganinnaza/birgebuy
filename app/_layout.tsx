import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { supabase } from '../src/lib/supabase';
import { useUserStore } from '../src/store/userStore';
import { useGroupStore } from '../src/store/groupStore';

export default function RootLayout() {
  const resetUser = useUserStore((s) => s.resetDemo);
  const resetGroups = useGroupStore((s) => s.resetDemo);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        resetUser();
        resetGroups();
      }
    });
    return () => subscription.unsubscribe();
  }, [resetUser, resetGroups]);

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
