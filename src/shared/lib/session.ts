import { authService } from '@/shared/lib/auth';

/**
 * Chamada quando o servidor responde 401. Só encerra a sessão se o token recusado
 * ainda for o atual: uma resposta atrasada não pode derrubar um login novo.
 */
export function expireIfCurrent(sentToken: string | null) {
  if (sentToken && sentToken === authService.getToken()) {
    authService.expireSession();
  }
}
