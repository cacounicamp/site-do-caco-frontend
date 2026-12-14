import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { Tooltip } from '@/shared/ui/tooltip';
import type { User } from '../api/usersApi';
import { ROLES } from '../labels';
import { ShieldCheck, ShieldOff, UserCheck, UserX, Loader2, CalendarDays, Mail } from 'lucide-react';
import { isSuperAdmin } from '@/shared/lib/roles';

function getInitials(name: string | null | undefined) {
  if (!name) return '?';
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join('');
}

function formatDate(dateStr: string | null | undefined) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

interface UserCardProps {
  user: User;
  isPending: boolean;
  onChangeRole: (user: User) => void;
  onToggleSuspend: (user: User) => void;
}

export function UserCard({ user, isPending, onChangeRole, onToggleSuspend }: UserCardProps) {
  const initials = getInitials(user.name);
  const protectedAccount = isSuperAdmin(user.role);

  return (
    <Card
      className={`group relative flex flex-col overflow-hidden rounded-2xl border transition-all duration-200
        hover:shadow-lg hover:-translate-y-0.5
        ${user.suspended ? 'border-destructive/30 bg-destructive/[0.03]' : 'bg-card'}`}
    >
      {/* Colored top accent bar */}
      <div className={`h-1.5 w-full ${user.suspended ? 'bg-destructive/60' : ROLES[user.role].stripe}`} />

      <div className="flex flex-col items-center gap-4 px-5 py-5">
        {/* Avatar + suspended badge */}
        <div className="relative">
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.name}
              className={`w-20 h-20 rounded-full object-cover ring-4
                ${user.suspended ? 'ring-destructive/30' : 'ring-background'}
                shadow-md`}
            />
          ) : (
            <div
              className={`w-20 h-20 rounded-full ring-4 shadow-md flex items-center justify-center text-2xl font-bold
                ${
                  user.suspended
                    ? 'ring-destructive/30 bg-destructive/10 text-destructive'
                    : 'ring-background bg-primary/10 text-primary'
                }`}
            >
              {initials}
            </div>
          )}

          {user.suspended && (
            <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-destructive px-2 py-0.5 text-[10px] font-semibold text-destructive-foreground shadow">
              Suspenso
            </span>
          )}
        </div>

        {/* Name + role badge */}
        <div className="flex flex-col items-center gap-1.5 w-full min-w-0">
          <Tooltip content={user.name}>
            <p className="font-semibold text-base leading-tight text-center truncate w-full">
              {user.name || 'Sem nome'}
            </p>
          </Tooltip>

          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium
              ${ROLES[user.role].badge}`}
          >
            {ROLES[user.role].label}
          </span>
        </div>

        {/* Meta info */}
        <div className="w-full space-y-1.5 text-xs text-muted-foreground">
          <div className="flex items-center gap-2 min-w-0">
            <Mail className="w-3.5 h-3.5 shrink-0 opacity-60" />
            <Tooltip content={user.email}>
              <span className="truncate">{user.email}</span>
            </Tooltip>
          </div>
          <div className="flex items-center gap-2">
            <CalendarDays className="w-3.5 h-3.5 shrink-0 opacity-60" />
            <span>Membro desde {formatDate(user.createdAt)}</span>
          </div>
        </div>

        {/* Divider */}
        <div className="w-full border-t" />

        {/* Actions */}
        {!protectedAccount ? (
          <div className="flex flex-col gap-2 w-full">
            <Button
              variant="outline"
              className="w-full gap-1.5 text-sm h-9 rounded-lg"
              onClick={() => onChangeRole(user)}
              disabled={isPending}
            >
              {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
              Alterar acesso
            </Button>

            <Button
              variant={user.suspended ? 'default' : 'destructive'}
              className="w-full gap-1.5 text-sm h-9 rounded-lg"
              onClick={() => onToggleSuspend(user)}
              disabled={isPending}
            >
              {isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : user.suspended ? (
                <UserCheck className="w-4 h-4" />
              ) : (
                <UserX className="w-4 h-4" />
              )}
              {user.suspended ? 'Reativar' : 'Suspender'}
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldOff className="w-3.5 h-3.5 opacity-60" />
            Não gerenciável via painel
          </div>
        )}
      </div>
    </Card>
  );
}
