/**
 * Upload de arquivos com progresso. Isolado de `http.ts` porque depende de
 * XMLHttpRequest (fetch não expõe evento de progresso de upload).
 */
import { authService } from '@/shared/lib/auth';
import { buildUrl, handleRejection } from './apiCommon';
import { ApiError } from './errors';

type ProgressCallback = (percent: number) => void;

function uploadFormData(
  method: 'POST' | 'PUT',
  endpoint: string,
  formData: FormData,
  onProgress?: ProgressCallback | null,
): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const token = authService.getToken();

    if (onProgress) {
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          onProgress(Math.round((e.loaded / e.total) * 100));
        }
      });
    }

    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          resolve(xhr.responseText ? JSON.parse(xhr.responseText) : null);
        } catch {
          reject(new ApiError('Resposta inválida do servidor', xhr.status));
        }
        return;
      }

      const error = ApiError.fromBody(xhr.responseText, xhr.status, xhr.statusText);
      handleRejection(error, token);
      reject(error);
    });

    xhr.addEventListener('error', () => reject(new ApiError('Erro de rede ao enviar arquivo', 0)));
    xhr.addEventListener('timeout', () => reject(new ApiError('Timeout ao enviar arquivo', 0)));

    xhr.open(method, buildUrl(endpoint));

    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    }

    xhr.send(formData);
  });
}

/** Para onde e como mandar um arquivo direto ao armazenamento, sem passar pela API. */
interface DirectUploadTarget {
  url: string;
  method: string;
  headers: Record<string, string>;
}

function uploadDirect(target: DirectUploadTarget, file: Blob, onProgress?: ProgressCallback): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    if (onProgress) {
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
      });
    }

    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new ApiError('O armazenamento recusou o arquivo. Tente de novo.', xhr.status));
    });
    xhr.addEventListener('error', () => reject(new ApiError('Erro de rede ao enviar arquivo', 0)));

    xhr.open(target.method, target.url);
    // A URL já é assinada: o token da sessão não vai junto
    Object.entries(target.headers).forEach(([name, value]) => xhr.setRequestHeader(name, value));
    xhr.send(file);
  });
}

export const uploadClient = {
  direct: uploadDirect,

  postFormDataWithProgress(endpoint: string, formData: FormData, onProgress: ProgressCallback | null = null) {
    return uploadFormData('POST', endpoint, formData, onProgress);
  },

  putFormDataWithProgress(endpoint: string, formData: FormData, onProgress: ProgressCallback | null = null) {
    return uploadFormData('PUT', endpoint, formData, onProgress);
  },
};
