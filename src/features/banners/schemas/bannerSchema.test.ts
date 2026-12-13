import { describe, expect, it } from 'vitest';
import { bannerSchema, toBannerFormData } from './bannerSchema';

const valid = { title: 'Semana da Computação', targetLink: '/eventos/secomp' };

describe('bannerSchema', () => {
  it.each(['/eventos', './eventos', 'https://unicamp.br'])('aceita o link %s', (targetLink) => {
    expect(bannerSchema.safeParse({ ...valid, targetLink }).success).toBe(true);
  });

  it.each(['', 'eventos', 'javascript:alert(1)'])('recusa o link "%s"', (targetLink) => {
    expect(bannerSchema.safeParse({ ...valid, targetLink }).success).toBe(false);
  });

  it('limita o título a 100 caracteres', () => {
    expect(bannerSchema.safeParse({ ...valid, title: 'a'.repeat(101) }).success).toBe(false);
  });
});

describe('toBannerFormData', () => {
  it('marca o banner novo como ativo e anexa a imagem', () => {
    const data = toBannerFormData(valid, new File(['x'], 'banner.jpg'), false);

    expect(data.get('active')).toBe('true');
    expect(data.get('imageFile')).toBeInstanceOf(File);
  });

  it('na edição sem imagem nova, não envia imagem nem status', () => {
    const data = toBannerFormData(valid, null, true);

    expect(data.has('imageFile')).toBe(false);
    expect(data.has('active')).toBe(false);
  });
});
