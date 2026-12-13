declare global {
  interface Window {
    gtag?: (command: 'event', event: string, data: Record<string, unknown>) => void;
  }
}

/** Registra um evento de uso. Sem `gtag` na página, só aparece no console em desenvolvimento. */
export function track(event: string, data: Record<string, unknown> = {}) {
  if (import.meta.env.DEV) console.debug('[analytics]', event, data);
  window.gtag?.('event', event, data);
}
