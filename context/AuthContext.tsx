import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type AuthState = {
  isAuthenticated: boolean;
  adminEmail: string;
  adminPassword: string;
  sessionPasswordAtLogin: string | null;
  rememberMe: boolean;
  loading: boolean;
};

type AuthContextValue = {
  state: AuthState;
  login: (email: string, password: string, rememberMe: boolean) => Promise<boolean>;
  logout: () => Promise<void>;
  changePassword: (
    currentPassword: string,
    newPassword: string,
  ) => Promise<{ success: boolean; error?: string }>;
};

const AUTH_STORAGE_KEY = 'AUTH_STATE_V1';

const defaultState: AuthState = {
  isAuthenticated: false,
  adminEmail: 'admin@admin.com',
  adminPassword: 'admin',
  sessionPasswordAtLogin: null,
  rememberMe: false,
  loading: true,
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<AuthState>(defaultState);

  const hydrateState = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
      if (!stored) {
        setState((prev) => ({ ...prev, loading: false }));
        return;
      }
      const parsed = JSON.parse(stored) as Omit<AuthState, 'loading'>;

      // Ensure required fields with fallbacks
      let nextState: AuthState = {
        ...defaultState,
        ...parsed,
        loading: false,
      };

      // If user did not opt-in to remember me, always start unauthenticated
      if (!nextState.rememberMe) {
        nextState = {
          ...nextState,
          isAuthenticated: false,
          sessionPasswordAtLogin: null,
        };
      }

      // Auto-logout on app restart if password changed between sessions
      if (
        nextState.isAuthenticated &&
        nextState.sessionPasswordAtLogin !== nextState.adminPassword
      ) {
        nextState = {
          ...nextState,
          isAuthenticated: false,
          sessionPasswordAtLogin: null,
        };
      }

      setState(nextState);
      await AsyncStorage.setItem(
        AUTH_STORAGE_KEY,
        JSON.stringify({
          ...nextState,
          loading: undefined,
        }),
      );
    } catch {
      setState((prev) => ({ ...prev, loading: false }));
    }
  }, []);

  useEffect(() => {
    void hydrateState();
  }, [hydrateState]);

  const persistState = useCallback(async (next: AuthState) => {
    setState(next);
    const { loading, ...toStore } = next;
    try {
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(toStore));
    } catch {
      // ignore storage errors for this demo
    }
  }, []);

  const login = useCallback(
    async (email: string, password: string, rememberMe: boolean) => {
      // Only allow the single admin account
      if (email.trim().toLowerCase() !== state.adminEmail.toLowerCase()) {
        return false;
      }
      if (password !== state.adminPassword) {
        return false;
      }

      const next: AuthState = {
        ...state,
        isAuthenticated: true,
        sessionPasswordAtLogin: state.adminPassword,
        rememberMe,
      };

      await persistState(next);
      return true;
    },
    [persistState, state],
  );

  const logout = useCallback(async () => {
    const next: AuthState = {
      ...state,
      isAuthenticated: false,
      sessionPasswordAtLogin: null,
    };
    await persistState(next);
  }, [persistState, state]);

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      if (!currentPassword || !newPassword) {
        return {
          success: false,
          error: 'Please fill in all fields.',
        };
      }

      if (currentPassword !== state.adminPassword) {
        return {
          success: false,
          error: 'Current password is incorrect.',
        };
      }

      if (newPassword.length < 3) {
        return {
          success: false,
          error: 'New password must be at least 3 characters.',
        };
      }

      // Update admin password and force logout
      const next: AuthState = {
        ...state,
        adminPassword: newPassword,
        isAuthenticated: false,
        sessionPasswordAtLogin: null,
      };

      await persistState(next);

      return {
        success: true,
      };
    },
    [persistState, state],
  );

  const value: AuthContextValue = {
    state,
    login,
    logout,
    changePassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};