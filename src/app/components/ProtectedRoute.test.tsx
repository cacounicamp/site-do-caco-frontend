import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { AuthProvider } from '@/shared/contexts/AuthProvider';
import { authService, type User } from '@/shared/lib/auth';
import { ProtectedRoute } from './ProtectedRoute';

type Guard = 'requireAdmin' | 'requireEditor' | 'requireSuperAdmin';

function login(role: User['role']) {
  authService.setToken('token', Date.now() + 60_000);
  authService.setUser({
    id: '1',
    name: 'Ana',
    email: 'ana@exemplo.br',
    role,
    avatarUrl: null,
    whatsappGroupLink: null,
    suspended: false,
    createdAt: '2026-01-01T00:00:00Z',
  });
}

/** Onde a pessoa vai parar ao abrir uma rota protegida. */
function open(guard?: Guard) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AuthProvider>
        <MemoryRouter initialEntries={['/protegida']}>
          <Routes>
            <Route path="/" element={<p>início</p>} />
            <Route path="/login" element={<p>login</p>} />
            <Route
              path="/protegida"
              element={
                <ProtectedRoute {...(guard && { [guard]: true })}>
                  <p>conteúdo</p>
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>,
  );
  return screen.getByRole('paragraph').textContent;
}

describe('ProtectedRoute', () => {
  afterEach(() => {
    cleanup();
    authService.logout();
  });

  it('sem sessão, leva ao login', () => {
    expect(open()).toBe('login');
  });

  it.each<[Guard, User['role'], string]>([
    ['requireEditor', 'STUDENT', 'início'],
    ['requireEditor', 'EDITOR', 'conteúdo'],
    ['requireAdmin', 'EDITOR', 'início'],
    ['requireAdmin', 'ADMIN', 'conteúdo'],
    ['requireSuperAdmin', 'ADMIN', 'início'],
    ['requireSuperAdmin', 'SUPER_ADMIN', 'conteúdo'],
  ])('%s com %s mostra %s', (guard, role, expected) => {
    login(role);
    expect(open(guard)).toBe(expected);
  });
});
