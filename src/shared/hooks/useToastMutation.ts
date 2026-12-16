import { useMutation, useQueryClient, type InvalidateQueryFilters } from '@tanstack/react-query';
import { useToast } from '@/shared/ui/use-toast';

interface ToastContent {
  title: string;
  description?: string;
}

const content = (message: string | ToastContent): ToastContent =>
  typeof message === 'string' ? { title: message } : message;

interface ToastMutationOptions<TVariables, TData> {
  mutationFn: (variables: TVariables) => Promise<TData>;
  /** O aviso de sucesso; uma string é o título. A função pode devolver `null` para não avisar. */
  success: string | ToastContent | ((data: TData) => string | ToastContent | null);
  /** Uma string é o título, com a mensagem do erro embaixo. */
  failure: string | ((error: Error) => ToastContent);
  /** O que a mutação altera. Ela só termina depois de isso ser buscado de novo. */
  invalidate: InvalidateQueryFilters[];
}

/** A mutação comum: avisa o resultado e invalida o que mudou. */
export function useToastMutation<TVariables, TData>({
  mutationFn,
  success,
  failure,
  invalidate,
}: ToastMutationOptions<TVariables, TData>) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn,
    onSuccess: (data) => {
      const message = typeof success === 'function' ? success(data) : success;
      if (message !== null) toast(content(message));
      return Promise.all(invalidate.map((filters) => queryClient.invalidateQueries(filters)));
    },
    onError: (error) => {
      const message = typeof failure === 'function' ? failure(error) : { title: failure, description: error.message };
      toast({ ...message, variant: 'destructive' });
    },
  });
}
