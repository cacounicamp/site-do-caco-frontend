/**
 * Único ponto de leitura das variáveis de ambiente.
 * VITE_API_URL é obrigatória em produção; em desenvolvimento assume o backend local.
 */
const apiUrl = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:8080' : '');

if (!apiUrl) {
  throw new Error('Variável de ambiente VITE_API_URL ausente (veja .env.example).');
}

export const env = {
  /** URL base da API, já com o sufixo /api */
  apiBaseUrl: `${apiUrl}/api`,
} as const;
