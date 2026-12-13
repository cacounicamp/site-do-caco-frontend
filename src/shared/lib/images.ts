import type { Schema } from '@/shared/types/schemas';
import { uploadClient } from './upload';

/** Envia uma imagem avulsa (as do editor de texto) e devolve o endereço dela. */
export async function uploadImage(file: File, onProgress?: (percent: number) => void): Promise<string> {
  const data = new FormData();
  data.append('image', file);

  const response = (await uploadClient.postFormDataWithProgress(
    'admin/images',
    data,
    onProgress,
  )) as Schema<'ImageUploadResponseDTO'> | null;
  if (!response?.url) throw new Error('Resposta inválida do servidor');
  return response.url;
}
