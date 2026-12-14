/** O que `http.ts` e `upload.ts` precisam fazer do mesmo jeito. */
import { env } from '@/config/env';
import { authService } from '@/shared/lib/auth';
import type { ApiError } from './errors';

export function buildUrl(endpoint: string): string {
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
  return `${env.apiBaseUrl}/${cleanEndpoint}`;
}

/** Os efeitos de uma recusa do servidor que valem para qualquer chamada. */
export function handleRejection(error: ApiError, sentToken: string | null) {
  // Só encerra a sessão se o token recusado ainda for o atual: uma resposta atrasada
  // não pode derrubar um login novo
  if (error.status === 401 && sentToken && sentToken === authService.getToken()) {
    authService.expireSession();
  }

  // Formulário de perfil obrigatório não preenchido: o FormRequiredRedirect escuta
  if (error.status === 403 && error.code === 'form_required') {
    window.dispatchEvent(new CustomEvent('caco:form-required'));
  }
}
