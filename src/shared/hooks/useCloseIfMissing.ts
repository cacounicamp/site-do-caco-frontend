import { useEffect } from 'react';
import { useToast } from '@/shared/ui/use-toast';

/** Para diálogos abertos por um link antigo: avisa e fecha. */
export function useCloseIfMissing(missing: boolean, close: () => void, message: string) {
  const { toast } = useToast();

  useEffect(() => {
    if (!missing) return;
    toast({ title: message, variant: 'destructive' });
    close();
    // Só quando passa a faltar: `close` é recriada a cada renderização
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [missing]);
}
