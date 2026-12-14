import type { ReactNode } from 'react';

/** O endereço sai do título sozinho; só abre quem quer mudar (ou se houver erro). */
export function AddressSection({ invalid, children }: { invalid: boolean; children: ReactNode }) {
  return (
    <details className="space-y-2" open={invalid || undefined}>
      <summary className="cursor-pointer text-sm text-muted-foreground hover:underline">Endereço da página</summary>
      <div className="space-y-2 pt-2">{children}</div>
    </details>
  );
}
