import { QueryClient } from '@tanstack/react-query';
import { ApiError } from './errors';

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        // Erros 4xx não se resolvem tentando de novo; falhas de rede e 5xx, talvez
        retry: (failureCount, error) => {
          const isClientError = error instanceof ApiError && error.status >= 400 && error.status < 500;
          return !isClientError && failureCount < 2;
        },
      },
    },
  });
}

export const queryClient = createQueryClient();
