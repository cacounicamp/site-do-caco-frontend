/**
 * Para onde voltar depois do login (e do formulário de perfil). Fica no
 * sessionStorage: sobrevive à ida ao Google, mas não a fechar a aba.
 */
const KEY = 'caco:redirect';
const MAX_AGE = 60 * 60 * 1000;
const AUTH_PAGES = ['/login', '/auth/callback', '/formulario-perfil'];

export function saveRedirect(path: string) {
  // Só caminhos do próprio site, e nunca as telas do próprio login
  if (!path.startsWith('/') || path.startsWith('//') || AUTH_PAGES.some((page) => path.startsWith(page))) return;
  sessionStorage.setItem(KEY, JSON.stringify({ path, savedAt: Date.now() }));
}

/** Devolve o destino salvo (ou a home) e o esquece. */
export function takeRedirect(): string {
  const saved = sessionStorage.getItem(KEY);
  sessionStorage.removeItem(KEY);
  if (!saved) return '/';
  try {
    const { path, savedAt } = JSON.parse(saved);
    return Date.now() - savedAt > MAX_AGE ? '/' : path;
  } catch {
    return '/';
  }
}
