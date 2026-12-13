import { env } from '@/config/env';
import { httpClient } from '@/shared/lib/http';
import { setCookie, getCookie, deleteCookie, setCookieWithTimestamp } from '@/shared/utils/cookies';

const AUTH_TOKEN_KEY = 'caco_auth_token';
const AUTH_USER_KEY = 'caco_auth_user';
const AUTH_EXPIRY_KEY = 'caco_auth_expiry';
export const AUTH_CHANGED_EVENT = 'caco:auth-changed';
export const SESSION_EXPIRED_EVENT = 'caco:session-expired';

// Tempo de expiração padrão: 24 horas
const DEFAULT_TOKEN_EXPIRY_MILLISECONDS = 24 * 60 * 60 * 1000;

class AuthService {
  emitAuthChanged() {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
    }
  }

  // Login com token já recebido do OAuth callback
  async loginWithToken(token, expiresInMilliseconds) {
    try {
      const expiryMilliseconds = expiresInMilliseconds || DEFAULT_TOKEN_EXPIRY_MILLISECONDS;
      
      const expiryTimestamp = Date.now() + expiryMilliseconds;
      
      // Salva o token temporariamente para que httpClient possa usá-lo
      this.setToken(token, expiryTimestamp);
      
      // Busca dados do usuário usando o token
      const user = await httpClient.get('user/me');
      
      // Salva o usuário
      this.setUser(user);
      
      return { token, user };
    } catch (error) {
      // Repropaga erros com código especial sem perder o código (ex.: form_required)
      if (error.code) {
        throw error;
      }
      throw new Error('Falha ao processar autenticação: ' + error.message);
    }
  }

  // Redireciona para o fluxo OAuth do Google no backend
  redirectToGoogleLogin() {
    window.location.href = `${env.apiBaseUrl}/oauth2/authorization/google`;
  }

  logout() {
    deleteCookie(AUTH_TOKEN_KEY);
    deleteCookie(AUTH_USER_KEY);
    deleteCookie(AUTH_EXPIRY_KEY);
    this.emitAuthChanged();
  }

  // Encerra uma sessão que deixou de valer (prazo vencido ou 401 do servidor),
  // avisando a interface. Para o logout pedido pelo usuário, use logout().
  expireSession() {
    this.logout();
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
  }

  setToken(token, expiryTimestamp) {
    setCookieWithTimestamp(AUTH_TOKEN_KEY, token, expiryTimestamp);
    setCookie(AUTH_EXPIRY_KEY, expiryTimestamp.toString(), 365); // 1 ano para o timestamp
    this.emitAuthChanged();
  }

  // Os getters apenas leem: são chamados durante a renderização
  getToken() {
    const token = getCookie(AUTH_TOKEN_KEY);
    return token && !this.isTokenExpired() ? token : null;
  }

  getTokenExpiry() {
    const expiry = getCookie(AUTH_EXPIRY_KEY);
    return expiry ? parseInt(expiry, 10) : null;
  }

  isTokenExpired() {
    const expiry = this.getTokenExpiry();
    if (!expiry) return true;
    return Date.now() > expiry;
  }

  getTimeUntilExpiry() {
    const expiry = this.getTokenExpiry();
    if (!expiry) return 0;
    const timeLeft = expiry - Date.now();
    return timeLeft > 0 ? timeLeft : 0;
  }

  setUser(user) {
    setCookie(AUTH_USER_KEY, JSON.stringify(user), 365); // 1 ano
    this.emitAuthChanged();
  }

  getUser() {
    if (!this.getToken()) {
      return null;
    }

    const user = getCookie(AUTH_USER_KEY);
    if (!user) {
      return null;
    }

    try {
      return JSON.parse(user);
    } catch {
      return null;
    }
  }

  isAuthenticated() {
    return this.getToken() !== null;
  }

  isAdmin() {
    const user = this.getUser();
    return user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';
  }

  isSuperAdmin() {
    const user = this.getUser();
    return user?.role === 'SUPER_ADMIN';
  }
}

export const authService = new AuthService();
