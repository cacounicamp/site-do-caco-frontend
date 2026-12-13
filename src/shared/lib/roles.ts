/** O que cada nível de acesso pode. Só decide o que a tela mostra: quem garante é o backend. */
import type { Schema } from '@/shared/types/schemas';

type Role = Schema<'UserResponseDTO'>['role'];

export const isSuperAdmin = (role: Role | undefined) => role === 'SUPER_ADMIN';
export const isAdmin = (role: Role | undefined) => role === 'ADMIN' || isSuperAdmin(role);
export const canEdit = (role: Role | undefined) => role === 'EDITOR' || isAdmin(role);
