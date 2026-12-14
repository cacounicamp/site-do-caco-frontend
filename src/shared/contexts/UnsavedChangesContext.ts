import { createContext } from 'react';

export interface UnsavedEntry {
  dirty: boolean;
  /** O formulário guarda rascunho do texto neste navegador. */
  draft: boolean;
  /** As mudanças já foram salvas ou descartadas; vale até o formulário se dizer limpo. */
  released: boolean;
}

export interface UnsavedChangesRegistry {
  register: (entry: UnsavedEntry) => () => void;
  /** Roda `action` na hora ou, se algum dos `entries` tiver mudanças, depois de confirmar. */
  confirm: (action: () => void, entries?: UnsavedEntry[]) => void;
  /** Esquece as mudanças de todos os formulários (ex.: o registro foi excluído). */
  discard: () => void;
}

export const UnsavedChangesContext = createContext<UnsavedChangesRegistry | null>(null);
