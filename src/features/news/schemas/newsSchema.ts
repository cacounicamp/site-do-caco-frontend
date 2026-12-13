import { z } from 'zod';

const required = (message: string) => z.string().trim().min(1, message);

export const newsSchema = z.object({
  title: required('Título é obrigatório'),
  // Hífens nas pontas são permitidos enquanto se digita e removidos ao salvar
  slug: z
    .string()
    .transform((slug) => slug.replace(/^-+|-+$/g, ''))
    .pipe(
      z
        .string()
        .min(1, 'Slug é obrigatório')
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use apenas letras minúsculas, números e hífens'),
    ),
  summary: required('Resumo é obrigatório'),
  content: required('Conteúdo é obrigatório'),
});

export type NewsFormValues = z.infer<typeof newsSchema>;

export const emptyNewsForm: NewsFormValues = { title: '', slug: '', summary: '', content: '' };

/** Valida um rascunho salvo, que pode estar incompleto. */
export const newsDraftSchema = z.object({
  title: z.string(),
  slug: z.string(),
  summary: z.string(),
  content: z.string(),
});

export interface CoverImageChange {
  file: File | null;
  removed: boolean;
}

export function toNewsFormData(values: NewsFormValues, cover: CoverImageChange, isUpdate: boolean): FormData {
  const data = new FormData();
  Object.entries(values).forEach(([field, value]) => data.append(field, value));

  if (isUpdate) data.append('removeCoverImage', String(cover.removed));
  if (cover.file) data.append('coverImage', cover.file);

  return data;
}
