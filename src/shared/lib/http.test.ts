import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { authService, SESSION_EXPIRED_EVENT } from '@/shared/lib/auth';
import { httpClient } from './http';

const respond = (status: number) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response('{}', { status })),
  );

describe('sessão e 401', () => {
  const onExpired = vi.fn();

  beforeEach(() => {
    authService.logout();
    onExpired.mockClear();
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
  });
  afterEach(() => {
    window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
    vi.unstubAllGlobals();
  });

  it('encerra a sessão quando o servidor recusa o token', async () => {
    authService.setToken('t', Date.now() + 60_000);
    respond(401);
    await expect(httpClient.get('x')).rejects.toMatchObject({ status: 401 });
    expect(authService.getToken()).toBeNull();
    expect(onExpired).toHaveBeenCalledOnce();
  });

  it('não avisa quem nunca esteve logado', async () => {
    respond(401);
    await expect(httpClient.get('x')).rejects.toBeDefined();
    expect(onExpired).not.toHaveBeenCalled();
  });

  it('403 não encerra a sessão', async () => {
    authService.setToken('t', Date.now() + 60_000);
    respond(403);
    await expect(httpClient.get('x')).rejects.toBeDefined();
    expect(authService.getToken()).toBe('t');
  });

  it('ler um token vencido não faz logout nem emite eventos', () => {
    authService.setToken('t', Date.now() + 60_000);
    vi.useFakeTimers();
    vi.setSystemTime(Date.now() + 120_000);
    const logout = vi.spyOn(authService, 'logout');
    expect(authService.getToken()).toBeNull();
    expect(authService.getUser()).toBeNull();
    expect(logout).not.toHaveBeenCalled();
    logout.mockRestore();
    vi.useRealTimers();
  });
});
