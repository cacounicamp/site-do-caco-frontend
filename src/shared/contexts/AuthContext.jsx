import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { authService, AUTH_CHANGED_EVENT } from '@/shared/services/authService';

const AuthContext = createContext();

// Maior atraso aceito por setTimeout
const MAX_TIMEOUT = 2 ** 31 - 1;

function readSession() {
  const isAuthenticated = authService.isAuthenticated();
  return {
    isAuthenticated,
    user: authService.getUser(),
    expiresAt: isAuthenticated ? authService.getTokenExpiry() : null,
  };
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);
  const queryClient = useQueryClient();

  // Só troca o estado se algo mudou, para não renderizar o app inteiro à toa
  const syncSession = useCallback(() => {
    setSession((current) => {
      const next = readSession();
      return JSON.stringify(next) === JSON.stringify(current) ? current : next;
    });
  }, []);

  useEffect(() => {
    // Cookies não emitem evento: ao voltar para a aba, conferimos se outra aba mudou a sessão
    window.addEventListener(AUTH_CHANGED_EVENT, syncSession);
    document.addEventListener('visibilitychange', syncSession);
    return () => {
      window.removeEventListener(AUTH_CHANGED_EVENT, syncSession);
      document.removeEventListener('visibilitychange', syncSession);
    };
  }, [syncSession]);

  // Encerra a sessão quando o token vence
  useEffect(() => {
    if (!session.expiresAt) return undefined;
    const delay = Math.min(Math.max(session.expiresAt - Date.now(), 0) + 1, MAX_TIMEOUT);
    const timer = setTimeout(() => authService.expireSession(), delay);
    return () => clearTimeout(timer);
  }, [session.expiresAt]);

  // Dados em cache podem ser privados: apaga tudo quando o usuário muda ou sai
  const userId = session.user?.id;
  useEffect(() => {
    if (!userId) return undefined;
    return () => queryClient.clear();
  }, [userId, queryClient]);

  const logout = useCallback(() => {
    authService.logout();
  }, []);

  const value = {
    isAuthenticated: session.isAuthenticated,
    user: session.user,
    login: syncSession,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
