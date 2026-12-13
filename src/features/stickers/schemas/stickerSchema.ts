import { z } from 'zod';
import type { Sticker } from '../api/stickersApi';

export const IMAGE_MAX_BYTES = 5 * 1024 * 1024;

const textFields = z.object({
  name: z.string().trim().min(1, 'Nome é obrigatório').max(120, 'Nome deve ter no máximo 120 caracteres'),
  description: z.string().max(600, 'Descrição deve ter no máximo 600 caracteres'),
  /** Vazio: sem evento. */
  originEventId: z.string(),
});

const imageField = z
  .instanceof(File)
  .refine((file) => file.type.startsWith('image/'), 'Selecione um arquivo de imagem')
  .refine((file) => file.size <= IMAGE_MAX_BYTES, 'A imagem deve ter no máximo 5MB')
  .nullable();

/** Na edição, sem arquivo novo a imagem atual é mantida. */
export const stickerSchema = (isUpdate: boolean) =>
  textFields.extend({
    image: isUpdate ? imageField : imageField.refine((file) => file !== null, 'Imagem é obrigatória'),
  });

export type StickerFormValues = z.input<typeof textFields> & { image: File | null };
export type StickerDraft = z.input<typeof textFields>;

// Sem limites: um rascunho incompleto ou longo demais ainda deve ser recuperado
export const stickerDraftSchema = z.object({ name: z.string(), description: z.string(), originEventId: z.string() });

export const stickerDraftKey = (userId: string | undefined) => `sticker:create:${userId}`;

export const emptyStickerDraft: StickerDraft = { name: '', description: '', originEventId: '' };

export const toStickerForm = (sticker?: Sticker): StickerFormValues => ({
  name: sticker?.name ?? '',
  description: sticker?.description ?? '',
  originEventId: sticker?.originEvent?.id ?? '',
  image: null,
});

export function toStickerFormData(values: StickerFormValues, isUpdate: boolean): FormData {
  const data = new FormData();
  data.append('name', values.name.trim());
  // Na edição, o campo vazio apaga o que havia
  if (isUpdate || values.description) data.append('description', values.description);
  if (isUpdate || values.originEventId) data.append('originEventId', values.originEventId);
  if (values.image) data.append('image', values.image);
  return data;
}
