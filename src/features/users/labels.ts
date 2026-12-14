import type { Role } from './api/usersApi';

export const ROLES: Record<Role, { label: string; badge: string }> = {
  STUDENT: { label: 'Estudante', badge: 'bg-muted text-muted-foreground' },
  EDITOR: { label: 'Editore', badge: 'bg-rainbow-blue-fill text-rainbow-blue-ink' },
  ADMIN: { label: 'Admin', badge: 'bg-rainbow-purple-fill text-rainbow-purple-ink' },
  SUPER_ADMIN: { label: 'Super Admin', badge: 'bg-rainbow-rose-fill text-rainbow-rose-ink' },
};

/** O backend não deixa promover ninguém a Super Admin. */
export const ASSIGNABLE_ROLES: Role[] = ['STUDENT', 'EDITOR', 'ADMIN'];
