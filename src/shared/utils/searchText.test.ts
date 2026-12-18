import { describe, expect, it } from 'vitest';
import { matchesSearch, searchText } from './searchText';

describe('searchText', () => {
  it('tira acentos e maiúsculas', () => {
    expect(searchText('João Çalves ÂNGELA')).toBe('joao calves angela');
  });
});

describe('matchesSearch', () => {
  it('acha com ou sem acento, nos dois sentidos', () => {
    expect(matchesSearch('José Ávila', 'jose avila')).toBe(true);
    expect(matchesSearch('Jose Avila', 'JOSÉ ÁVILA')).toBe(true);
  });

  it('busca vazia acha tudo; texto diferente não acha', () => {
    expect(matchesSearch('Ana', '  ')).toBe(true);
    expect(matchesSearch('Ana', 'Bia')).toBe(false);
  });
});
