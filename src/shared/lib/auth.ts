/**
 * A sessão guardada no navegador: token e usuário em cookies. Só guarda e lê; o
 * fluxo de login fica na feature `auth`.
 */
import type { Schema } from '@/shared/types/schemas';
import { deleteCookie, getCookie, setCookie } from './cookies';

export type User = Schema<'UserResponseDTO'>;

const AUTH_TOKEN_KEY = 'caco_auth_token';
const AUTH_USER_KEY = 'caco_auth_user';
const AUTH_EXPIRY_KEY = 'caco_auth_expiry';
export const AUTH_CHANGED_EVENT = 'caco:auth-changed';
export const SESSION_EXPIRED_EVENT = 'caco:session-expired';

const inOneYear = () => Date.now() + 365 * 24 * 60 * 60 * 1000;
const emitAuthChanged = () => window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));

export const authService = {
  logout() {
    deleteCookie(AUTH_TOKEN_KEY);
    deleteCookie(AUTH_USER_KEY);
    deleteCookie(AUTH_EXPIRY_KEY);
    emitAuthChanged();
  },

  /**
   * Encerra uma sessão que deixou de valer (prazo vencido ou 401 do servidor),
   * avisando a interface. Para o logout pedido pelo usuário, use `logout()`.
   */
  expireSession() {
    authService.logout();
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
  },

  setToken(token: string, expiresAt: number) {
    setCookie(AUTH_TOKEN_KEY, token, expiresAt);
    setCookie(AUTH_EXPIRY_KEY, String(expiresAt), inOneYear());
    emitAuthChanged();
  },

  // Os getters apenas leem: são chamados durante a renderização
  getToken(): string | null {
    const token = getCookie(AUTH_TOKEN_KEY);
    return token && authService.getTimeUntilExpiry() > 0 ? token : null;
  },

  getTokenExpiry(): number | null {
    const expiry = getCookie(AUTH_EXPIRY_KEY);
    return expiry ? Number(expiry) : null;
  },

  getTimeUntilExpiry() {
    return Math.max((authService.getTokenExpiry() ?? 0) - Date.now(), 0);
  },

  setUser(user: User) {
    setCookie(AUTH_USER_KEY, JSON.stringify(user), inOneYear());
    emitAuthChanged();
  },

  getUser(): User | null {
    const user = authService.getToken() && getCookie(AUTH_USER_KEY);
    if (!user) return null;
    try {
      return JSON.parse(user);
    } catch {
      return null;
    }
  },

  isAuthenticated() {
    return authService.getToken() !== null;
  },

  isSuperAdmin() {
    return authService.getUser()?.role === 'SUPER_ADMIN';
  },
};
