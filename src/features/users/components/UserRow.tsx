import { Loader2, ShieldCheck, ShieldOff, UserCheck, UserX } from 'lucide-react';
import { AdminRow } from '@/shared/components/AdminList';
import { IconButton } from '@/shared/ui/icon-button';
import { Tooltip } from '@/shared/ui/tooltip';
import { isSuperAdmin } from '@/shared/lib/roles';
import { cn } from '@/shared/lib/utils';
import type { User } from '../api/usersApi';
import { ROLES } from '../labels';

const AVATAR = 'h-12 w-12 shrink-0 rounded-full bg-muted object-cover';
const TAG = 'whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold';

const initials = (name: string | null | undefined) =>
  (name ?? '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

interface UserRowProps {
  user: User;
  isPending: boolean;
  onChangeRole: (user: User) => void;
  onToggleSuspend: (user: User) => void;
}

export function UserRow({ user, isPending, onChangeRole, onToggleSuspend }: UserRowProps) {
  const since = user.createdAt ? `desde ${new Date(user.createdAt).toLocaleDateString('pt-BR')}` : '';

  return (
    <AdminRow
      image={
        user.avatarUrl ? (
          <img src={user.avatarUrl} alt="" loading="lazy" className={AVATAR} />
        ) : (
          <span aria-hidden className={cn(AVATAR, 'flex items-center justify-center font-bold')}>
            {initials(user.name)}
          </span>
        )
      }
      title={user.name || 'Sem nome'}
      meta={
        <>
          <span className="block break-all">{user.email}</span>
          {since && <span className="block whitespace-nowrap">{since}</span>}
        </>
      }
      tags={
        <span className="flex gap-1.5">
          <span className={cn(TAG, ROLES[user.role].badge)}>{ROLES[user.role].label}</span>
          {user.suspended && (
            <span className={cn(TAG, 'bg-destructive text-destructive-foreground')}>Conta suspensa</span>
          )}
        </span>
      }
      actions={
        isSuperAdmin(user.role) ? (
          <Tooltip content="Não dá para gerenciar pelo painel">
            <span tabIndex={0} className="flex h-9 w-[76px] items-center justify-center text-muted-foreground">
              <ShieldOff className="h-4 w-4" aria-label="Não dá para gerenciar pelo painel" />
            </span>
          </Tooltip>
        ) : (
          <>
            <IconButton label="Alterar acesso" onClick={() => onChangeRole(user)} disabled={isPending}>
              <ShieldCheck />
            </IconButton>
            <IconButton
              label={user.suspended ? 'Reativar' : 'Suspender'}
              className={user.suspended ? undefined : 'text-destructive hover:text-destructive'}
              onClick={() => onToggleSuspend(user)}
              disabled={isPending}
            >
              {isPending ? <Loader2 className="animate-spin" /> : user.suspended ? <UserCheck /> : <UserX />}
            </IconButton>
          </>
        )
      }
    />
  );
}
