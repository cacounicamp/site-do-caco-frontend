import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Componente que escuta mudanças de rota e faz scroll para o topo da página.
 * Deve ser inserido dentro do roteador.
 */
export function ScrollToTop() {
  const { pathname, state } = useLocation();
  const overlay = Boolean(state?.overlay);
  const previous = useRef({ pathname, overlay });

  useEffect(() => {
    const last = previous.current;
    previous.current = { pathname, overlay };
    // Abrir ou fechar um diálogo com endereço não tira a página do lugar
    if (pathname !== last.pathname && (overlay || last.overlay)) return;
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname, overlay]);

  return null;
}
