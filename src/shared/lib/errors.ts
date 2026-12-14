/**
 * Erro unificado para todas as chamadas à API: traz `status`, `code` e, quando o
 * backend rejeita campos, `details`.
 */

export interface ApiErrorDetail {
  field?: string;
  message: string;
}

interface SpringErrorBody {
  timestamp?: string;
  status?: number;
  error?: string;
  message?: string;
  path?: string;
  /** Presente quando o backend rejeita a requisição por @Valid (BindingResult) */
  errors?: Array<{ field?: string; defaultMessage?: string; message?: string }>;
}

function fallbackMessage(status: number, statusText: string) {
  if (status >= 500) return 'O servidor teve um problema. Tente de novo em instantes.';
  if (status === 404) return 'Não encontramos o que você procurava.';
  if (status === 403) return 'Você não tem permissão para fazer isso.';
  return `Erro HTTP ${status}: ${statusText}`;
}

export class ApiError extends Error {
  status: number;
  code?: string;
  details: ApiErrorDetail[];

  constructor(message: string, status: number, code?: string, details: ApiErrorDetail[] = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }

  static async fromResponse(response: Response): Promise<ApiError> {
    return ApiError.fromBody(await response.text().catch(() => ''), response.status, response.statusText);
  }

  static fromBody(text: string, status: number, statusText: string): ApiError {
    let body: SpringErrorBody | null = null;
    try {
      body = JSON.parse(text);
    } catch {
      // corpo vazio ou não-JSON
    }

    if (!body) {
      return new ApiError(fallbackMessage(status, statusText), status);
    }

    const details: ApiErrorDetail[] = Array.isArray(body.errors)
      ? body.errors.map((e) => ({
          field: e.field,
          message: e.defaultMessage || e.message || 'Campo inválido',
        }))
      : [];

    // Em falha do servidor, o texto dele é técnico e não ajuda quem está no site
    const message =
      details.length > 0
        ? details.map((d) => d.message).join(' | ')
        : (status < 500 && body.message) || fallbackMessage(status, statusText);

    return new ApiError(message, status, body.error, details);
  }
}
