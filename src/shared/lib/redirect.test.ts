// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { saveRedirect, takeRedirect } from './redirect';

afterEach(() => {
  vi.useRealTimers();
  sessionStorage.clear();
});

describe('redirect', () => {
  it('devolve o destino uma única vez', () => {
    saveRedirect('/perfil?a=1');
    expect(takeRedirect()).toBe('/perfil?a=1');
    expect(takeRedirect()).toBe('/');
  });

  it('não troca o destino pelas telas de login nem por outro site', () => {
    saveRedirect('/album');
    saveRedirect('/login?error=x');
    saveRedirect('//evil.example');
    saveRedirect('https://evil.example');
    expect(takeRedirect()).toBe('/album');
  });

  it('expira depois de uma hora', () => {
    vi.useFakeTimers();
    saveRedirect('/album');
    vi.advanceTimersByTime(61 * 60 * 1000);
    expect(takeRedirect()).toBe('/');
  });
});
