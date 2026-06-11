import { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Redirect } from 'expo-router';
import { supabase } from '../src/lib/supabase';
import { useUserStore } from '../src/store/userStore';
import { colors } from '../src/theme';

export default function Index() {
  const { setProfile, profile } = useUserStore();
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    async function checkSession() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          const { data } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();

          if (data?.onboarding_complete) {
            setProfile({
              userId: session.user.id,
              name: data.name,
              phone: data.phone,
              age: data.age,
              gender: data.gender,
              city: data.city,
              interests: data.interests ?? [],
              budgetKZT: data.budget_kzt ?? 0,
              simVerified: data.sim_verified ?? false,
              simId: data.sim_id ?? '',
              onboardingComplete: true,
            });
            setAuthenticated(true);
          }
        }
      } catch {
        // Network error — fall through to local state
      } finally {
        setLoading(false);
      }
    }
    checkSession();
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (authenticated || profile.onboardingComplete) {
    return <Redirect href="/(tabs)/feed" />;
  }

  return <Redirect href="/(onboarding)/welcome" />;
}
