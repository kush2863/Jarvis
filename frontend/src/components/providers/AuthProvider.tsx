'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getSupabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/authStore';

// ============================================================================
// Auth Provider Component
// ============================================================================

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const router = useRouter();
  const { setSession, setLoading, signOut } = useAuthStore();

  useEffect(() => {
    const supabase = getSupabase();

    // Get initial session
    const initializeAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        setSession(session);
      } catch (error) {
        console.error('Failed to get initial session:', error);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);

        if (event === 'SIGNED_OUT') {
          signOut();
          router.push('/login');
        } else if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
          // Session is set above
        } else if (event === 'USER_UPDATED') {
          // Refresh the page to get updated user data
          router.refresh();
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [setSession, setLoading, signOut, router]);

  return <>{children}</>;
}
