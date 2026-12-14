import { useState } from 'react';

/**
 * O registro que o endereço pede, tirado de uma lista já carregada (`records`). Depois de achado,
 * continua valendo mesmo que suma da lista, para o formulário aberto não sumir junto.
 */
export function useRecord<T>(id: string | null | undefined, records: T[] | undefined, getId: (record: T) => string) {
  const [kept, setKept] = useState<T>();
  const record = id
    ? (records?.find((item) => getId(item) === id) ?? (kept && getId(kept) === id ? kept : undefined))
    : undefined;
  if (record && record !== kept) setKept(record);

  return {
    record,
    loading: Boolean(id && !records),
    /** O endereço pede um registro que não existe (mais). */
    missing: Boolean(id && records && !record),
  };
}
