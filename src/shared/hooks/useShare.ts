import { useToast } from '@/shared/ui/use-toast';

/** Abre o compartilhamento do aparelho; sem ele, copia o endereço da página. */
export function useShare() {
  const { toast } = useToast();

  return (title: string) => {
    if (navigator.share) {
      navigator.share({ title, url: window.location.href }).catch(() => {});
      return;
    }
    navigator.clipboard.writeText(window.location.href);
    toast({ title: 'Link copiado' });
  };
}
