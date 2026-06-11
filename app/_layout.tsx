import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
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
