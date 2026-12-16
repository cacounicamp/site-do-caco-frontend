import { useCallback, useEffect, useRef, useState } from 'react';
import { createStorageItem, type StorageItemOptions } from '@/shared/lib/storage';
import { useToast } from '@/shared/ui/use-toast';

export interface UseDraftOptions<T> extends Pick<StorageItemOptions<T>, 'version' | 'parse'> {
  /** Identifica o formulário, ex.: `bulletin:create`. */
  key: string;
  /** Valores atuais do formulário (`form.watch()` ou o estado local). */
  values: T;
  /** Valores do formulário em branco. Enquanto for igual a eles, não há rascunho. */
  emptyValues: T;
  /** Passe `false` ao editar um registro existente. */
  enabled?: boolean;
  delay?: number;
  /** Recebe o rascunho salvo, uma única vez, na abertura: é onde o formulário o restaura. */
  onRestore?: (draft: T) => void;
}

// Arquivos não sobrevivem ao JSON, então ficam fora do rascunho
const skipFiles = (_key: string, value: unknown) => (value instanceof Blob ? undefined : value);

const serialize = (value: unknown) => JSON.stringify(value, skipFiles);

const storageKey = (key: string) => `caco:draft:${key}`;

/** Para telas que só avisam que há um rascunho, sem abrir o formulário. */
export const hasStoredDraft = (key: string) => createStorageItem(storageKey(key)).get() !== null;
export const removeStoredDraft = (key: string) => createStorageItem(storageKey(key)).remove();

/**
 * Salva o formulário no navegador enquanto a pessoa digita.
 *
 * Se havia um rascunho salvo ao abrir, ele chega em `onRestore` (e fica em `draft`).
 * Chame `clear` depois de salvar no servidor ou quando a pessoa descartar.
 */
export function useDraft<T>({
  key,
  values,
  emptyValues,
  enabled = true,
  delay = 500,
  version,
  parse,
  onRestore,
}: UseDraftOptions<T>) {
  const [item] = useState(() => createStorageItem<T>(storageKey(key), { version, parse, replacer: skipFiles }));
  const [draft] = useState(() => (enabled ? item.get() : null));
  const [hasDraft, setHasDraft] = useState(draft !== null);
  // Para avisar só quando o rascunho nasce, e não a cada gravação
  const exists = useRef(draft !== null);
  const { toast } = useToast();

  // Restaura já na primeira renderização, e não em um efeito: quem só lê o valor inicial,
  // como o editor de markdown, precisa nascer com o rascunho
  useState(() => {
    if (draft !== null) onRestore?.(draft);
  });

  const serialized = serialize(values);
  const emptySerialized = serialize(emptyValues);
  const initialSerialized = useRef(serialized);
  const changed = useRef(false);
  const pendingSave = useRef<(() => void) | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (!enabled) return undefined;
    // Nada é gravado nem apagado antes de o formulário mudar pela primeira vez
    if (!changed.current && serialized === initialSerialized.current) return undefined;
    changed.current = true;

    pendingSave.current = () => {
      pendingSave.current = null;
      if (serialized === emptySerialized) {
        item.remove();
        exists.current = false;
        setHasDraft(false);
      } else {
        item.set(JSON.parse(serialized));
        if (!exists.current) {
          toast({ title: 'Rascunho salvo', description: 'Você pode sair e continuar depois.' });
        }
        exists.current = true;
        setHasDraft(true);
      }
    };
    timer.current = setTimeout(() => pendingSave.current?.(), delay);
    return () => clearTimeout(timer.current);
  }, [serialized, emptySerialized, enabled, delay, item, toast]);

  // Fechar o formulário antes do prazo não pode perder o que foi digitado
  useEffect(() => () => pendingSave.current?.(), []);

  const clear = useCallback(() => {
    clearTimeout(timer.current);
    pendingSave.current = null;
    item.remove();
    exists.current = false;
    setHasDraft(false);
  }, [item]);

  return { draft, hasDraft, clear };
}
