import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { usePagedList } from '@/shared/hooks/usePagedList';
import { usersApi, type Role, type User } from '../api/usersApi';
import { useToastMutation } from '@/shared/hooks/useToastMutation';

export const userKeys = {
  all: ['users'] as const,
  list: (term: string) => ['users', 'list', term] as const,
};

const PAGE_SIZE = 12;

export function useUsers({ search, page }: { search: string; page: number }) {
  const term = useDebouncedValue(search.trim());
  const { items, ...list } = usePagedList(
    userKeys.list(term),
    (next) => (term ? usersApi.search(term, next, PAGE_SIZE) : usersApi.list(next, PAGE_SIZE)),
    page,
  );

  return { ...list, searching: term !== '', users: items };
}

function useUserMutation<T>(
  mutationFn: (variables: T) => Promise<User>,
  success: (user: User) => string,
  failure: string,
) {
  return useToastMutation({
    mutationFn,
    success,
    failure,
    invalidate: [{ queryKey: userKeys.all }],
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
