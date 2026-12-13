import { useState } from 'react';
import { ChevronLeft, ChevronRight, RefreshCw, Search, Users, X } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog';
import { Spinner } from '@/shared/components/Spinner';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { cn } from '@/shared/lib/utils';
import { ChangeRoleDialog } from '../components/ChangeRoleDialog';
import { UserCard } from '../components/UserCard';
import { useSetSuspended, useUsers } from '../hooks/useUsers';
import { ROLES } from '../labels';

export function SuperAdminPage() {
  usePageTitle('Gerenciar Usuários');
  const [search, setSearch] = useState('');
  const [role, setRole] = useState(null);
  const [page, setPage] = useState(0);
  const [changingRole, setChangingRole] = useState(null);
  const [suspending, setSuspending] = useState(null);
  const list = useUsers({ search, role, page });
  const setSuspended = useSetSuspended();

  const changeSearch = (value) => {
    setSearch(value);
    setPage(0);
  };
  const changeRoleFilter = (value) => {
    setRole(value === 'ALL' ? null : value);
    setPage(0);
  };

  const suspended = suspending?.suspended;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2">
            <Users className="w-7 h-7 text-primary" />
            Gerenciar Usuários
          </h1>
          {!list.isPending && (
            <p className="text-sm text-muted-foreground mt-1">
              {list.filtering ? `${list.total} resultado(s)` : `${list.total} usuárie(s) cadastrade(s)`}
            </p>
          )}
        </div>
        <Button variant="outline" size="sm" onClick={() => list.refetch()} disabled={list.isFetching} className="self-start sm:self-auto">
          <RefreshCw className={cn('w-4 h-4', list.isFetching && 'animate-spin')} />
          Atualizar
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input aria-label="Buscar usuários" placeholder="Buscar por nome ou e-mail..." value={search} onChange={(e) => changeSearch(e.target.value)} className="pl-9 pr-9" />
          {search && (
            <button type="button" aria-label="Limpar busca" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" onClick={() => changeSearch('')}>
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <Select value={role ?? 'ALL'} onValueChange={changeRoleFilter}>
          <SelectTrigger aria-label="Filtrar por acesso" className="w-full sm:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Todos os acessos</SelectItem>
            {Object.entries(ROLES).map(([value, { label }]) => (
              <SelectItem key={value} value={value}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {list.isPending ? (
        <Spinner className="py-20" />
      ) : list.error ? (
        <div className="flex flex-col items-center py-20 gap-3 text-center">
          <p role="alert" className="text-destructive font-medium">{list.error.message}</p>
          <Button variant="outline" onClick={() => list.refetch()}>Tentar novamente</Button>
        </div>
      ) : list.users.length === 0 ? (
        <p className="py-20 text-center text-muted-foreground">Nenhume usuárie encontrade</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {list.users.map((user) => (
            <UserCard
              key={user.id}
              user={user}
              isPending={setSuspended.isPending && setSuspended.variables.id === user.id}
              onChangeRole={setChangingRole}
              onToggleSuspend={setSuspending}
            />
          ))}
        </div>
      )}

      {list.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <Button variant="outline" size="sm" aria-label="Página anterior" onClick={() => setPage(page - 1)} disabled={page === 0}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-sm text-muted-foreground">Página {page + 1} de {list.totalPages}</span>
          <Button variant="outline" size="sm" aria-label="Próxima página" onClick={() => setPage(page + 1)} disabled={page >= list.totalPages - 1}>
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
        onConfirm={() => setSuspended.mutate({ id: suspending.id, suspended: !suspending.suspended })}
      />
    </div>
  );
}
