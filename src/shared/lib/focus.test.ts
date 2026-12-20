import { afterEach, describe, expect, it, vi } from 'vitest';
import { focusPanel } from './focus';

function setPointer(fine: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: fine, media: query }));
}

function openPanel(html: string) {
  const panel = document.createElement('div');
  panel.tabIndex = -1;
  panel.innerHTML = html;
  document.body.append(panel);
  const event = new Event('focus-open', { cancelable: true });
  Object.defineProperty(event, 'currentTarget', { value: panel });
  focusPanel(event);
  return { panel, event };
}

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
});

describe('focusPanel', () => {
  it('com teclado físico, deixa o foco ir para o primeiro campo', () => {
    setPointer(true);
    const { event } = openPanel('<input />');
    expect(event.defaultPrevented).toBe(false);
  });

  it('no toque, não abre o teclado virtual: o foco fica no painel', () => {
    setPointer(false);
    const { panel, event } = openPanel('<input />');
    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(panel);
  });

  it('sem campos, o foco fica no painel em qualquer aparelho', () => {
    setPointer(true);
    const { panel, event } = openPanel('<button>X</button>');
    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(panel);
  });
});
