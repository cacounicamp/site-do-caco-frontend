import { describe, expect, it } from 'vitest';
import { slugify } from '@/shared/utils/slugify';
import { newsSchema, toNewsFormData } from './newsSchema';

const valid = { title: 'Título', slug: 'titulo', summary: 'Resumo', content: 'Texto' };

describe('slugify', () => {
  it('remove acentos, espaços e o que o backend rejeita', () => {
    expect(slugify('  Eleições do CACo_2026! ')).toBe('eleicoes-do-caco2026');
  });
});

describe('newsSchema', () => {
  it('apara hífens nas pontas do slug', () => {
    expect(newsSchema.parse({ ...valid, slug: '-titulo-' }).slug).toBe('titulo');
  });

  it('rejeita campos só com espaços e slug inválido', () => {
    const result = newsSchema.safeParse({ ...valid, title: '  ', slug: 'a--b' });
    expect(result.error?.issues.map((issue) => issue.path[0])).toEqual(['title', 'slug']);
  });
});

describe('toNewsFormData', () => {
  it('só envia removeCoverImage na edição', () => {
    const cover = { file: null, removed: true };
    expect(toNewsFormData(valid, cover, false).has('removeCoverImage')).toBe(false);
    expect(toNewsFormData(valid, cover, true).get('removeCoverImage')).toBe('true');
  });
});
