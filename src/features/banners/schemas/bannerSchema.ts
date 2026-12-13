import { z } from 'zod';

export const MAX_BANNER_IMAGE_BYTES = 8 * 1024 * 1024;

/** Aceita caminhos do próprio site (`/eventos/x`) ou endereços http(s). */
function isValidTarget(value: string) {
  if (value.startsWith('/') || value.startsWith('./')) return true;
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

export const bannerSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Informe o título')
    .max(100, 'O título não pode ter mais de 100 caracteres'),
  targetLink: z
    .string()
    .trim()
    .min(1, 'Informe o link de redirecionamento')
    .refine(isValidTarget, 'Use um endereço https://… ou um caminho como /eventos'),
});

export type BannerFormValues = z.infer<typeof bannerSchema>;

export const emptyBannerForm: BannerFormValues = { title: '', targetLink: '' };

/** O rascunho pode estar incompleto, então não passa pelas regras do envio. */
export const bannerDraftSchema = z.object({ title: z.string(), targetLink: z.string() });

/** Sem `image`, o backend mantém a imagem atual. Banner novo nasce ativo. */
export function toBannerFormData(values: BannerFormValues, image: File | null, isUpdate: boolean) {
  const data = new FormData();
  data.append('title', values.title);
  data.append('targetLink', values.targetLink);
  if (image) data.append('imageFile', image);
  if (!isUpdate) data.append('active', 'true');
  return data;
}
