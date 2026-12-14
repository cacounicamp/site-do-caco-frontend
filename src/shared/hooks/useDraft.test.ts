import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useDraft } from './useDraft';

type Values = { title: string; image?: Blob | null };

const emptyValues: Values = { title: '' };
const STORAGE_KEY = 'caco:draft:teste';

function render(initial: Values = emptyValues, enabled = true, onRestore = vi.fn()) {
  return renderHook(({ values }) => useDraft<Values>({ key: 'teste', values, emptyValues, enabled, onRestore }), {
    initialProps: { values: initial },
  });
}

const wait = () => act(() => vi.advanceTimersByTime(500));
const stored = () => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')?.data ?? null;

describe('useDraft', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('salva depois de uma pausa na digitação, sem arquivos', () => {
    const { result, rerender } = render();
    rerender({ values: { title: 'olá', image: new Blob(['x']) } });
    expect(stored()).toBeNull();
    wait();
    expect(stored()).toEqual({ title: 'olá' });
    expect(result.current.hasDraft).toBe(true);
  });

  it('restaura o rascunho e não o apaga ao abrir o formulário vazio', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, data: { title: 'salvo' } }));
    const { result } = render();
    wait();
    expect(result.current.draft).toEqual({ title: 'salvo' });
    expect(stored()).toEqual({ title: 'salvo' });
  });

  it('entrega o rascunho ao formulário uma única vez', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, data: { title: 'salvo' } }));
    const onRestore = vi.fn();
    const { rerender } = render(emptyValues, true, onRestore);
    rerender({ values: { title: 'salvo' } });
    expect(onRestore.mock.calls).toEqual([[{ title: 'salvo' }]]);
  });

  it('não perde o texto se o formulário fechar antes do prazo', () => {
    const { rerender, unmount } = render();
    rerender({ values: { title: 'rápido' } });
    unmount();
    expect(stored()).toEqual({ title: 'rápido' });
  });

  it('apaga quando o formulário volta a ficar vazio', () => {
    const { rerender } = render();
    rerender({ values: { title: 'a' } });
    wait();
    rerender({ values: emptyValues });
    wait();
    expect(stored()).toBeNull();
  });

  it('clear cancela o salvamento pendente', () => {
    const { result, rerender, unmount } = render();
    rerender({ values: { title: 'enviado' } });
    act(() => result.current.clear());
    wait();
    unmount();
    expect(stored()).toBeNull();
  });

  it('desativado, não lê nem grava', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, data: { title: 'salvo' } }));
    const onRestore = vi.fn();
    const { result, rerender } = render(emptyValues, false, onRestore);
    rerender({ values: { title: 'edição' } });
    wait();
    expect(onRestore).not.toHaveBeenCalled();
    expect(result.current.draft).toBeNull();
    expect(stored()).toEqual({ title: 'salvo' });
  });
});
