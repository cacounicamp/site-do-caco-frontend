import { describe, expect, it } from 'vitest';
import { slugify } from '@/shared/utils/slugify';
import { bulletinSchema, toBulletinFormData } from './bulletinSchema';

const valid = { title: 'Título', slug: 'titulo', summary: 'Resumo', content: 'Texto' };

describe('slugify', () => {
  it('remove acentos, espaços e o que o backend rejeita', () => {
    expect(slugify('  Eleições do CACo_2026! ')).toBe('eleicoes-do-caco2026');
  });
});

describe('bulletinSchema', () => {
  it('apara hífens nas pontas do slug', () => {
    expect(bulletinSchema.parse({ ...valid, slug: '-titulo-' }).slug).toBe('titulo');
  });

  it('rejeita campos só com espaços e slug inválido', () => {
    const result = bulletinSchema.safeParse({ ...valid, title: '  ', slug: 'a--b' });
    expect(result.error?.issues.map((issue) => issue.path[0])).toEqual(['title', 'slug']);
  });
});

describe('toBulletinFormData', () => {
  it('envia só os campos de texto', () => {
    expect([...toBulletinFormData(valid).keys()]).toEqual(['title', 'slug', 'summary', 'content']);
  });
});
