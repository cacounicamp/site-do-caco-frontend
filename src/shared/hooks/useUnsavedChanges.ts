import { useCallback, useContext, useLayoutEffect, useRef } from 'react';
import { UnsavedChangesContext, type UnsavedEntry } from '../contexts/UnsavedChangesContext';

/**
 * Para botões que descartam formulários de outros componentes (voltar para a
 * lista, editar outro item): pede confirmação se qualquer um tiver mudanças.
 */
export function useConfirmLeave() {
  const registry = useContext(UnsavedChangesContext);
  return useCallback((action: () => void) => (registry ? registry.confirm(action) : action()), [registry]);
}

/** Para quando o que estava sendo editado deixa de existir: nada a confirmar. */
export function useDiscardChanges() {
  const registry = useContext(UnsavedChangesContext);
  return useCallback(() => registry?.discard(), [registry]);
}

/**
 * Marca um formulário com mudanças não salvas: trocar de página ou fechar a aba
 * passa a pedir confirmação.
 */
export function useUnsavedChanges(dirty: boolean, { draft = false }: { draft?: boolean } = {}) {
  const registry = useContext(UnsavedChangesContext);
  const entry = useRef<UnsavedEntry>({ dirty: false, draft: false, released: false });

  useLayoutEffect(() => {
    if (!dirty) entry.current.released = false;
    entry.current.dirty = dirty && !entry.current.released;
    entry.current.draft = draft;
  });
  useLayoutEffect(() => registry?.register(entry.current), [registry]);

  /** Para fechar este formulário (diálogo, "Cancelar"): só as mudanças dele contam. */
  const confirmClose = useCallback(
    (action: () => void) => (registry ? registry.confirm(action, [entry.current]) : action()),
    [registry],
  );

  /** Chame logo depois de salvar, antes de navegar para outra página. */
  const release = useCallback(() => {
    entry.current.released = true;
    entry.current.dirty = false;
  }, []);

  return { confirmClose, release };
}
