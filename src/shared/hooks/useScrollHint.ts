import { useCallback, useState } from 'react';

/** Se ainda há conteúdo abaixo do que aparece numa área que rola. `ref` vai na área. */
export function useScrollHint() {
  const [more, setMore] = useState(false);

  const ref = useCallback((node: HTMLElement | null) => {
    if (!node) return;
    const measure = () => {
      // Sem rolagem própria (no celular, por exemplo) não há o que indicar
      const scrolls = getComputedStyle(node).overflowY === 'auto';
      setMore(scrolls && node.scrollHeight - node.clientHeight - node.scrollTop > 8);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    // O conteúdo cresce quando as imagens chegam, sem a área mudar de tamanho
    for (const child of node.children) observer.observe(child);
    node.addEventListener('scroll', measure, { passive: true });
    return () => {
      observer.disconnect();
      node.removeEventListener('scroll', measure);
    };
  }, []);

  return { ref, more };
}
