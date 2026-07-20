import React, {
  createContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import { QueryClient } from '@tanstack/react-query';
import { User } from '../types/auth.type';
import { authService } from '../services/auth.service';
import { syncPushTokenToServer } from '../services/pushNotification.service';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  restoreSession: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

interface AuthProviderProps {
  children: React.ReactNode;
  queryClient: QueryClient;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children, queryClient }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loggedInRef = useRef(false);

  const restoreSession = useCallback(async () => {
    try {
      setIsLoading(true);
      const restoredUser = await Promise.race([
        authService.restoreSession(),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 8000)),
      ]);

      if (!loggedInRef.current) {
        setUser(restoredUser);

        if (restoredUser) {
          syncPushTokenToServer().catch((e) =>
            console.error('[AuthContext] syncPushTokenToServer error:', e)
          );
        }
      }
    } catch {
      if (!loggedInRef.current) {
        setUser(null);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const login = useCallback(async (email: string, password: string) => {

    queryClient.clear();
    const loggedUser = await authService.login(email, password);
    loggedInRef.current = true;
    setUser(loggedUser);

    syncPushTokenToServer().catch((e) =>
      console.error('[AuthContext] syncPushTokenToServer error:', e)
    );
  }, [queryClient]);

  const register = useCallback(async (fullName: string, email: string, password: string) => {
    await authService.register(email, password, fullName);
  }, []);

  const logout = useCallback(async () => {
    loggedInRef.current = false;

    setUser(null);
    queryClient.clear();

    authService.logout().catch(() => {});
  }, [queryClient]);

  const value: AuthContextValue = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    register,
    logout,
    restoreSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
