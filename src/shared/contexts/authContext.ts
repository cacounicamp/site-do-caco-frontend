import { createContext } from 'react';
import type { User } from '@/shared/lib/auth';

export interface AuthContextValue {
  isAuthenticated: boolean;
  user: User | null;
  /** Relê a sessão guardada no navegador. */
  login: () => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
