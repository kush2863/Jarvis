import { create } from 'zustand';
import { devtools, subscribeWithSelector } from 'zustand/middleware';
import type { User, Session } from '@supabase/supabase-js';

// ============================================================================
// Types
// ============================================================================

interface AuthStoreState {
  user: User | null;
  session: Session | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

interface AuthStoreActions {
  setUser: (user: User | null) => void;
  setSession: (session: Session | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  signOut: () => void;
  reset: () => void;
}

type AuthStore = AuthStoreState & AuthStoreActions;

// ============================================================================
// Initial State
// ============================================================================

const initialState: AuthStoreState = {
  user: null,
  session: null,
  isAuthenticated: false,
  isLoading: true, // Start as loading until we check auth state
  error: null,
};

// ============================================================================
// Store
// ============================================================================

export const useAuthStore = create<AuthStore>()(
  devtools(
    subscribeWithSelector((set) => ({
      ...initialState,

      setUser: (user) =>
        set(
          { user, isAuthenticated: !!user },
          false,
          'auth/setUser'
        ),

      setSession: (session) =>
        set(
          {
            session,
            user: session?.user ?? null,
            isAuthenticated: !!session,
          },
          false,
          'auth/setSession'
        ),

      setLoading: (loading) =>
        set({ isLoading: loading }, false, 'auth/setLoading'),

      setError: (error) =>
        set({ error }, false, 'auth/setError'),

      signOut: () =>
        set(
          {
            user: null,
            session: null,
            isAuthenticated: false,
            error: null,
          },
          false,
          'auth/signOut'
        ),

      reset: () => set(initialState, false, 'auth/reset'),
    })),
    { name: 'auth-store' }
  )
);

// ============================================================================
// Selectors
// ============================================================================

export const selectUser = (state: AuthStore) => state.user;
export const selectSession = (state: AuthStore) => state.session;
export const selectIsAuthenticated = (state: AuthStore) => state.isAuthenticated;
export const selectIsLoading = (state: AuthStore) => state.isLoading;
export const selectAuthError = (state: AuthStore) => state.error;
export const selectAccessToken = (state: AuthStore) => state.session?.access_token ?? null;
