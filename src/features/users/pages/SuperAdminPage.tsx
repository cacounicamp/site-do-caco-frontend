import { useState } from 'react';
import { ChevronLeft, ChevronRight, RefreshCw, Users } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { SearchInput } from '@/shared/ui/search-input';
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog';
import { InfiniteSentinel } from '@/shared/components/InfiniteSentinel';
import { Spinner } from '@/shared/components/Spinner';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { cn } from '@/shared/lib/utils';
import type { User } from '../api/usersApi';
import { ChangeRoleDialog } from '../components/ChangeRoleDialog';
import { AdminList } from '@/shared/components/AdminList';
import { UserRow } from '../components/UserRow';
import { useSetSuspended, useUsers } from '../hooks/useUsers';

export function SuperAdminPage() {
  usePageTitle('Gerenciar usuáries');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [changingRole, setChangingRole] = useState<User | null>(null);
  const [suspending, setSuspending] = useState<User | null>(null);
  const list = useUsers({ search, page });
  const setSuspended = useSetSuspended();

  const changeSearch = (value: string) => {
    setSearch(value);
    setPage(0);
  };

  const suspended = suspending?.suspended;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2">
            <Users className="w-7 h-7 text-primary" />
            Gerenciar usuáries
          </h1>
          {!list.isPending && (
            <p className="text-sm text-muted-foreground mt-1">
              {list.searching ? `${list.total} resultado(s)` : `${list.total} usuárie(s) cadastrade(s)`}
            </p>
          )}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => list.refetch()}
          disabled={list.isFetching}
          className="self-start sm:self-auto"
        >
          <RefreshCw className={cn('w-4 h-4', list.isFetching && 'animate-spin')} />
          Atualizar
        </Button>
      </div>

      <SearchInput
        aria-label="Buscar usuáries"
        placeholder="Buscar por nome ou e-mail..."
        value={search}
        onChange={changeSearch}
      />

      {list.isPending ? (
        <Spinner className="py-20" />
      ) : list.error ? (
        <div className="flex flex-col items-center py-20 gap-3 text-center">
          <p role="alert" className="text-destructive font-medium">
            {list.error.message}
          </p>
          <Button variant="outline" onClick={() => list.refetch()}>
            Tentar novamente
          </Button>
        </div>
      ) : list.users.length === 0 ? (
        <p className="py-20 text-center text-muted-foreground">Nenhume usuárie encontrade</p>
      ) : (
        <AdminList>
          {list.users.map((user) => (
            <UserRow
              key={user.id}
              user={user}
              isPending={setSuspended.isPending && setSuspended.variables.id === user.id}
              onChangeRole={setChangingRole}
              onToggleSuspend={setSuspending}
            />
          ))}
        </AdminList>
      )}

      {list.scrolling && <InfiniteSentinel {...list.more} />}

      {!list.scrolling && list.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <Button
            variant="outline"
            size="sm"
            aria-label="Página anterior"
            onClick={() => setPage(page - 1)}
            disabled={page === 0}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-sm text-muted-foreground">
            Página {page + 1} de {list.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            aria-label="Próxima página"
            onClick={() => setPage(page + 1)}
            disabled={page >= list.totalPages - 1}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      )}

      {changingRole && <ChangeRoleDialog user={changingRole} onClose={() => setChangingRole(null)} />}

      <ConfirmDeleteDialog
        open={suspending !== null}
        onOpenChange={(open) => !open && setSuspending(null)}
        title={suspended ? 'Reativar conta?' : 'Suspender conta?'}
        description={
          suspended
            ? `A conta de ${suspending?.name} será reativada e voltará a acessar o sistema.`
            : `A conta de ${suspending?.name} será suspensa e não poderá acessar o sistema.`
        }
        confirmText={suspended ? 'Reativar' : 'Suspender'}
        variant={suspended ? 'bg-primary text-primary-foreground hover:bg-primary/90' : undefined}
        onConfirm={() => suspending && setSuspended.mutate({ id: suspending.id, suspended: !suspending.suspended })}
      />
    </div>
  );
}
