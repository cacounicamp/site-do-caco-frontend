import { httpClient } from '@/shared/lib/http';
import type { User } from '@/shared/lib/auth';
import type { Schema } from '@/shared/types/schemas';

export type { User };
export type Role = User['role'];
export type UserPage = Schema<'PageUserResponseDTO'>;

export const usersApi = {
  /** Os mais novos primeiro. */
  list: (page: number, size: number): Promise<UserPage> =>
    httpClient.get(`super-admin/users?page=${page}&size=${size}&sortBy=createdAt&direction=desc`),
  /** Por trecho do nome ou do e-mail, em ordem de nome. */
  search: (q: string, page: number, size: number): Promise<UserPage> =>
    httpClient.get(`super-admin/users/search?${new URLSearchParams({ q, page: String(page), size: String(size) })}`),
  changeRole: (id: string, role: Role): Promise<User> => httpClient.put(`super-admin/users/${id}/role`, { role }),
  suspend: (id: string): Promise<User> => httpClient.put(`super-admin/users/${id}/suspend`),
  unsuspend: (id: string): Promise<User> => httpClient.put(`super-admin/users/${id}/unsuspend`),
};
