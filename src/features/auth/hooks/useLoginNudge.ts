import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

const RING = 'hsl(var(--primary) / 0.55)';
const NO_RING = 'hsl(var(--primary) / 0)';

/**
 * Chama atenção para as formas de entrar quando alguém clica em "Entrar" já estando na
 * página de login. `ref` vai no que contém as opções; cada uma leva `data-login-option`.
 */
export function useLoginNudge<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const { key, state } = useLocation();
  const nudge = Boolean((state as { nudge?: boolean } | null)?.nudge);

  useEffect(() => {
    const options = ref.current?.querySelectorAll<HTMLElement>('[data-login-option]');
    if (!nudge || !options?.length) return;

    options[0].scrollIntoView({ block: 'nearest' });
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const animations = [...options].flatMap((option) => [
      option.animate(
        [
          { boxShadow: `0 0 0 0 ${RING}` },
          { boxShadow: `0 0 0 5px ${RING}`, offset: 0.35 },
          { boxShadow: `0 0 0 12px ${NO_RING}` },
        ],
        { duration: 800, iterations: 2, easing: 'ease-out' },
      ),
      ...(still
        ? []
        : [
            option.animate(
              { translate: ['0', '-6px', '6px', '-4px', '4px', '-2px', '0'] },
              { duration: 450, easing: 'ease-in-out' },
            ),
          ]),
    ]);
    return () => animations.forEach((animation) => animation.cancel());
    // `key` muda a cada clique, então o efeito roda de novo mesmo com o mesmo estado
  }, [key, nudge]);

  return ref;
}
