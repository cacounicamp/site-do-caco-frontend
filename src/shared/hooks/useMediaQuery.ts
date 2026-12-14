import { useCallback, useSyncExternalStore } from 'react';

/** `true` enquanto a consulta CSS (ex.: `(max-width: 767px)`) valer. */
export function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener('change', onChange);
      return () => media.removeEventListener('change', onChange);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
}

/** Telas de celular: onde as listas paginadas carregam ao rolar. */
export const useIsMobile = () => useMediaQuery('(max-width: 767px)');
