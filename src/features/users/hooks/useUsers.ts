import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { useToast } from '@/shared/ui/use-toast';
import { usersApi, type Role, type User } from '../api/usersApi';

export const userKeys = {
  all: ['users'] as const,
  list: (term: string, page: number) => ['users', 'list', term, page] as const,
};

const PAGE_SIZE = 12;

export function useUsers({ search, page }: { search: string; page: number }) {
  const term = useDebouncedValue(search.trim());
  const query = useQuery({
    queryKey: userKeys.list(term, page),
    queryFn: () => (term ? usersApi.search(term, page, PAGE_SIZE) : usersApi.list(page, PAGE_SIZE)),
    placeholderData: keepPreviousData,
  });

  return {
    searching: term !== '',
    users: query.data?.content ?? [],
    total: query.data?.totalElements ?? 0,
    totalPages: query.data?.totalPages ?? 0,
    isPending: query.isPending,
    isFetching: query.isFetching,
    error: query.data ? null : query.error,
    refetch: query.refetch,
  };
}

function useUserMutation<T>(
  mutationFn: (variables: T) => Promise<User>,
  success: (user: User) => string,
  failure: string,
) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn,
    onSuccess: (user) => {
      toast({ title: success(user) });
      return queryClient.invalidateQueries({ queryKey: userKeys.all });
    },
    onError: (error) => {
      toast({ title: failure, description: error.message, variant: 'destructive' });
    },
  });
}

export function useChangeRole() {
  return useUserMutation(
    ({ id, role }: { id: string; role: Role }) => usersApi.changeRole(id, role),
    (user) => `Nível de acesso de ${user.name} alterado`,
    'Erro ao alterar o nível de acesso',
  );
}

export function useSetSuspended() {
  return useUserMutation(
    ({ id, suspended }: { id: string; suspended: boolean }) =>
      suspended ? usersApi.suspend(id) : usersApi.unsuspend(id),
    (user) => (user.suspended ? `Conta de ${user.name} suspensa` : `Conta de ${user.name} reativada`),
    'Erro ao mudar a situação da conta',
  );
}
