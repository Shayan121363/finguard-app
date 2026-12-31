import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { DEMO_PROFILE } from '../services/demoData';
import { isSupabaseConfigured, supabase } from '../services/supabase';
import type { Profile } from '../types/models';

interface AuthContextValue {
  user: { id: string; email: string } | null;
  profile: Profile | null;
  loading: boolean;
  isDemoMode: boolean;
  hasSeenOnboarding: boolean;
  completeOnboarding: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (fullName: string, email: string, password: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error?: string }>;
  enterDemoMode: () => Promise<void>;
  updateProfile: (patch: Partial<Profile>) => Promise<void>;
}

const ONBOARDING_KEY = 'finguard_onboarding_done';
const DEMO_SESSION_KEY = 'finguard_demo_session';

const AuthContext = createContext<AuthContextValue>({} as AuthContextValue);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function bootstrap() {
      try {
        const seen = await AsyncStorage.getItem(ONBOARDING_KEY);
        if (mounted && seen === 'true') setHasSeenOnboarding(true);

        let hasSupabaseSession = false;
        if (isSupabaseConfigured && supabase) {
          const { data } = await supabase.auth.getSession();
          if (data.session?.user && mounted) {
            hasSupabaseSession = true;
            setUser({ id: data.session.user.id, email: data.session.user.email || '' });
            await loadSupabaseProfile(data.session.user.id, data.session.user.email || '');
          }
        }
        if (!hasSupabaseSession) {
          const demoActive = await AsyncStorage.getItem(DEMO_SESSION_KEY);
          if (demoActive === 'true' && mounted) {
            const savedProfile = await AsyncStorage.getItem('finguard_demo_profile');
            setIsDemoMode(true);
            setUser({ id: DEMO_PROFILE.id, email: DEMO_PROFILE.email });
            setProfile(savedProfile ? JSON.parse(savedProfile) : DEMO_PROFILE);
          }
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    bootstrap();

    if (isSupabaseConfigured && supabase) {
      const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
        if (session?.user) {
          setUser({ id: session.user.id, email: session.user.email || '' });
          await loadSupabaseProfile(session.user.id, session.user.email || '');
        } else {
          setUser(null);
          setProfile(null);
        }
      });
      return () => {
        mounted = false;
        sub.subscription.unsubscribe();
      };
    }

    return () => {
      mounted = false;
    };
  }, []);

  async function loadSupabaseProfile(userId: string, email: string) {
    if (!supabase) return;
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).single();
    if (data) {
      setProfile(data as Profile);
    } else {
      setProfile({ ...DEMO_PROFILE, id: userId, email, full_name: email.split('@')[0] });
    }
  }

  const completeOnboarding = async () => {
    setHasSeenOnboarding(true);
    await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
  };

  const enterDemoMode = async () => {
    setIsDemoMode(true);
    setUser({ id: DEMO_PROFILE.id, email: DEMO_PROFILE.email });
    setProfile(DEMO_PROFILE);
    await AsyncStorage.setItem(DEMO_SESSION_KEY, 'true');
  };

  const signIn = async (email: string, password: string): Promise<{ error?: string }> => {
    if (email.trim().toLowerCase() === DEMO_PROFILE.email && password === 'Demo#2026') {
      await enterDemoMode();
      return {};
    }
    if (!isSupabaseConfigured || !supabase) {
      return {
        error:
          'Invalid credentials. In offline Demo Mode, use demo@finguard.app / Demo#2026 or tap "Continue in Demo Mode".',
      };
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
    setIsDemoMode(false);
    return {};
  };

  const signUp = async (
    fullName: string,
    email: string,
    password: string
  ): Promise<{ error?: string }> => {
    if (!isSupabaseConfigured || !supabase) {
      const customProfile: Profile = { ...DEMO_PROFILE, full_name: fullName, email };
      setIsDemoMode(true);
      setUser({ id: customProfile.id, email });
      setProfile(customProfile);
      await AsyncStorage.setItem(DEMO_SESSION_KEY, 'true');
      await AsyncStorage.setItem('finguard_demo_profile', JSON.stringify(customProfile));
      return {};
    }
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) return { error: error.message };
    return {};
  };

  const resetPassword = async (email: string): Promise<{ error?: string }> => {
    if (!isSupabaseConfigured || !supabase) {
      return {};
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) return { error: error.message };
    return {};
  };

  const signOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    await AsyncStorage.removeItem(DEMO_SESSION_KEY);
    setIsDemoMode(false);
    setUser(null);
    setProfile(null);
  };

  const updateProfile = async (patch: Partial<Profile>) => {
    if (!profile) return;
    const updated = { ...profile, ...patch };
    setProfile(updated);
    if (isSupabaseConfigured && supabase && user && !isDemoMode) {
      await supabase.from('profiles').update(patch).eq('id', user.id);
    } else {
      await AsyncStorage.setItem('finguard_demo_profile', JSON.stringify(updated));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isDemoMode,
        hasSeenOnboarding,
        completeOnboarding,
        signIn,
        signUp,
        signOut,
        resetPassword,
        enterDemoMode,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
