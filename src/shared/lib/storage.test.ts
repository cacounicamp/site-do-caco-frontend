import { beforeEach, describe, expect, it } from 'vitest';
import { createStorageItem } from './storage';

describe('createStorageItem', () => {
  beforeEach(() => localStorage.clear());

  it('salva, lê e remove', () => {
    const item = createStorageItem<{ title: string }>('k');
    item.set({ title: 'a' });
    expect(item.get()).toEqual({ title: 'a' });
    item.remove();
    expect(item.get()).toBeNull();
  });

  it('descarta conteúdo corrompido', () => {
    localStorage.setItem('k', '{quebrado');
    expect(createStorageItem('k').get()).toBeNull();
    expect(localStorage.getItem('k')).toBeNull();
  });

  it('descarta outra versão', () => {
    createStorageItem('k', { version: 1 }).set('antigo');
    expect(createStorageItem('k', { version: 2 }).get()).toBeNull();
  });

  it('descarta o que não passa na validação', () => {
    createStorageItem('k').set(1);
    const item = createStorageItem<string>('k', {
      parse: (data) => {
        if (typeof data !== 'string') throw new Error('inválido');
        return data;
      },
    });
    expect(item.get()).toBeNull();
  });
});
