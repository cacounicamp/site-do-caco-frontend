import { env } from '@/config/env';
import { ApiError } from '@/shared/lib/errors';
import { authService, type User } from '@/shared/lib/auth';
import { httpClient } from '@/shared/lib/http';

const DEFAULT_EXPIRY = 24 * 60 * 60 * 1000;

/** Sai do site para o OAuth do Google, que volta em `/auth/callback`. */
export const goToGoogleLogin = () => {
  window.location.href = `${env.apiBaseUrl}/oauth2/authorization/google`;
};

/**
 * Guarda o token recebido no callback e busca o usuário. Se faltar o formulário
 * de perfil (`form_required`), o token fica: é com ele que o formulário é enviado.
 */
export async function completeLogin(token: string, expiresIn = DEFAULT_EXPIRY) {
  authService.setToken(token, Date.now() + expiresIn);
  try {
    authService.setUser((await httpClient.get('user/me')) as unknown as User);
  } catch (error) {
    if (!(error instanceof ApiError && error.code === 'form_required')) authService.logout();
    throw error;
  }
}
