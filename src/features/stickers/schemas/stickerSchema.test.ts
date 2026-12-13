import { describe, expect, it } from 'vitest';
import { stickerSchema, toStickerFormData, type StickerFormValues } from './stickerSchema';

const values: StickerFormValues = { name: ' Balão ', description: '', originEventId: '', image: null };
const image = new File(['x'], 'a.png', { type: 'image/png' });

describe('stickerSchema', () => {
  it('exige a imagem só na criação', () => {
    expect(stickerSchema(false).safeParse(values).success).toBe(false);
    expect(stickerSchema(false).safeParse({ ...values, image }).success).toBe(true);
    expect(stickerSchema(true).safeParse(values).success).toBe(true);
  });

  it('recusa arquivo que não é imagem', () => {
    const file = new File(['x'], 'a.txt', { type: 'text/plain' });
    expect(stickerSchema(true).safeParse({ ...values, image: file }).success).toBe(false);
  });
});

describe('toStickerFormData', () => {
  it('omite os vazios na criação', () => {
    expect([...toStickerFormData({ ...values, image }, false).keys()]).toEqual(['name', 'image']);
  });

  it('envia os vazios na edição, para apagar no servidor', () => {
    const data = toStickerFormData(values, true);
    expect([...data.entries()]).toEqual([
      ['name', 'Balão'],
      ['description', ''],
      ['originEventId', ''],
    ]);
  });
});
