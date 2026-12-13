import { z } from 'zod';

export const profileSchema = z.object({
  name: z.string().trim().min(1, 'Nome é obrigatório').max(50, 'No máximo 50 caracteres'),
});

export function toProfileFormData(name: string, avatar: File | null): FormData {
  const data = new FormData();
  data.append('name', name);
  // Sem foto nova, o campo não vai: o backend mantém a atual
  if (avatar) data.append('avatar', avatar);
  return data;
}
