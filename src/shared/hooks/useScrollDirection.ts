import { useEffect, useState } from 'react';

/** `false` enquanto a pessoa rola para baixo; volta a `true` ao rolar para cima ou chegar ao topo. */
export function useScrollDirection() {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    let lastScrollY = 0;
    // No máximo uma leitura por quadro
    let frame: number | null = null;

    const update = () => {
      frame = null;
      const current = window.scrollY;
      if (current < 10 || current < lastScrollY) setIsVisible(true);
      else if (current > lastScrollY) setIsVisible(false);
      lastScrollY = current;
    };
    const onScroll = () => {
      frame ??= window.requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, []);

  return isVisible;
}
