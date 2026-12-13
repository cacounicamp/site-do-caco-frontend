import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/shared/ui/use-toast';
import { usersApi, type Role, type User } from '../api/usersApi';
import { filterUsers } from '../utils/users';

export const userKeys = {
  all: ['users'] as const,
  page: (page: number) => ['users', 'page', page] as const,
  everyone: ['users', 'everyone'] as const,
};

const PAGE_SIZE = 12;
const ALL_AT_ONCE = 2000;

/** Sem filtro, pagina no servidor. Com filtro, traz todo mundo e pagina aqui. */
export function useUsers({ search, role, page }: { search: string; role: Role | null; page: number }) {
  const filtering = search.trim() !== '' || role !== null;

  const paged = useQuery({
    queryKey: userKeys.page(page),
    queryFn: () => usersApi.list(page, PAGE_SIZE),
    placeholderData: keepPreviousData,
    enabled: !filtering,
  });
  const everyone = useQuery({
    queryKey: userKeys.everyone,
    queryFn: () => usersApi.list(0, ALL_AT_ONCE),
    enabled: filtering,
  });

  const query = filtering ? everyone : paged;
  const matches = filtering ? filterUsers(everyone.data?.content ?? [], search, role) : [];

  return {
    filtering,
    users: filtering ? matches.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE) : (paged.data?.content ?? []),
    total: filtering ? matches.length : (paged.data?.totalElements ?? 0),
    totalPages: filtering ? Math.ceil(matches.length / PAGE_SIZE) : (paged.data?.totalPages ?? 0),
    isPending: query.isPending,
    isFetching: query.isFetching,
    error: query.data ? null : query.error,
    refetch: query.refetch,
  };
}

function useUserMutation<T>(mutationFn: (variables: T) => Promise<User>, success: (user: User) => string, failure: string) {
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
    ({ id, suspended }: { id: string; suspended: boolean }) => (suspended ? usersApi.suspend(id) : usersApi.unsuspend(id)),
    (user) => (user.suspended ? `Conta de ${user.name} suspensa` : `Conta de ${user.name} reativada`),
    'Erro ao mudar a situação da conta',
  );
}
