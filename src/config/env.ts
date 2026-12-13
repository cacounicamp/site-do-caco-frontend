/**
 * Único ponto de leitura das variáveis de ambiente.
 *
 * Em produção o backend está no mesmo domínio do site, em /api, e nada precisa ser configurado.
 * Em desenvolvimento ele roda em localhost:8080. `VITE_API_URL` (sem o /api) troca o endereço.
 */
const apiUrl = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:8080' : '');

export const env = {
  /** URL base da API, já com o sufixo /api */
  apiBaseUrl: `${apiUrl}/api`,
} as const;
