import { describe, expect, it } from 'vitest';
import { codeStatus, extractCode, toExpiration } from './codes';

describe('extractCode', () => {
  it('pega o código do endereço de resgate', () => {
    expect(extractCode('https://caco.example/figurinhas/resgatar/ABCD1234')).toBe('ABCD1234');
    expect(extractCode('https://caco.example/figurinhas/resgatar/ABCD1234/?x=1')).toBe('ABCD1234');
    expect(extractCode(' ABCD1234 ')).toBe('ABCD1234');
  });

  it('recusa o que não tem o tamanho de um código', () => {
    expect(extractCode('https://example.com/abc')).toBeNull();
    expect(extractCode('ABCDEFGHIJKLM')).toBeNull();
  });
});

describe('codeStatus', () => {
  const now = new Date('2026-05-10T12:00:00Z');

  it('considera uso e validade', () => {
    expect(codeStatus({ used: false, expiresAt: null }, now)).toBe('available');
    expect(codeStatus({ used: true, expiresAt: null }, now)).toBe('used');
    expect(codeStatus({ used: false, expiresAt: '2026-05-09T12:00:00Z' }, now)).toBe('expired');
  });
});

describe('toExpiration', () => {
  it('vale até o fim do dia escolhido', () => {
    const end = new Date(toExpiration(new Date(2026, 4, 10)));
    expect([end.getDate(), end.getHours(), end.getMinutes()]).toEqual([10, 23, 59]);
  });
});
