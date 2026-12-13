/**
 * Acesso tipado ao localStorage. Nenhuma operação lança erro: armazenamento cheio,
 * bloqueado ou com conteúdo inválido equivale a "não há nada salvo".
 */

export interface StorageItemOptions<T> {
  /** Aumente quando o formato mudar: o que foi salvo antes é descartado. */
  version?: number;
  /** Valida o que foi lido e lança erro se for inválido (ex.: `schema.parse` do zod). */
  parse?: (data: unknown) => T;
  /** Permite filtrar valores ao serializar. */
  replacer?: (key: string, value: unknown) => unknown;
}

export interface StorageItem<T> {
  get(): T | null;
  set(value: T): void;
  remove(): void;
}

export function createStorageItem<T>(key: string, options: StorageItemOptions<T> = {}): StorageItem<T> {
  const { version = 1, parse, replacer } = options;

  function remove() {
    try {
      localStorage.removeItem(key);
    } catch {
      // armazenamento indisponível
    }
  }

  return {
    get() {
      try {
        const raw = localStorage.getItem(key);
        if (raw === null) return null;

        const stored = JSON.parse(raw);
        if (stored?.version !== version) throw new Error('versão antiga');

        return parse ? parse(stored.data) : (stored.data as T);
      } catch {
        remove();
        return null;
      }
    },

    set(value) {
      try {
        localStorage.setItem(key, JSON.stringify({ version, data: value }, replacer));
      } catch {
        // armazenamento cheio ou indisponível
      }
    },

    remove,
  };
}
