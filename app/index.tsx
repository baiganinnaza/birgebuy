import { Redirect } from 'expo-router';
import { useUserStore } from '../src/store/userStore';

export default function Index() {
  const onboardingComplete = useUserStore((s) => s.profile.onboardingComplete);
  return onboardingComplete
    ? <Redirect href="/(tabs)/feed" />
    : <Redirect href="/(onboarding)/welcome" />;
}
