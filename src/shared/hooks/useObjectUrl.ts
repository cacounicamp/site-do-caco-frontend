import { useEffect, useState } from 'react';

/** Um endereço temporário para mostrar o arquivo, liberado quando deixa de ser usado. */
export function useObjectUrl(file: File) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const created = URL.createObjectURL(file);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- o endereço só existe enquanto o efeito vale
    setUrl(created);
    return () => URL.revokeObjectURL(created);
  }, [file]);
  return url;
}
