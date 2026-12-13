import type { Role } from './api/usersApi';

export const ROLES: Record<Role, { label: string; badge: string; stripe: string }> = {
  STUDENT: {
    label: 'Estudante',
    badge: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    stripe: 'bg-gradient-to-r from-slate-300 to-slate-400',
  },
  EDITOR: {
    label: 'Editor',
    badge: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
    stripe: 'bg-gradient-to-r from-blue-400 to-blue-500',
  },
  ADMIN: {
    label: 'Admin',
    badge: 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300',
    stripe: 'bg-gradient-to-r from-violet-400 to-violet-600',
  },
  SUPER_ADMIN: {
    label: 'Super Admin',
    badge: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
    stripe: 'bg-gradient-to-r from-rose-400 to-rose-600',
  },
};

/** O backend não deixa promover ninguém a Super Admin. */
export const ASSIGNABLE_ROLES: Role[] = ['STUDENT', 'EDITOR', 'ADMIN'];
