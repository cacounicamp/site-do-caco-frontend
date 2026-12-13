import { createContext } from 'react';

export interface UnsavedEntry {
  dirty: boolean;
  /** O formulário guarda rascunho do texto neste navegador. */
  draft: boolean;
}

export interface UnsavedChangesRegistry {
  register: (entry: UnsavedEntry) => () => void;
  /** Roda `action` na hora ou, se algum dos `entries` tiver mudanças, depois de confirmar. */
  confirm: (action: () => void, entries?: UnsavedEntry[]) => void;
}

export const UnsavedChangesContext = createContext<UnsavedChangesRegistry | null>(null);
