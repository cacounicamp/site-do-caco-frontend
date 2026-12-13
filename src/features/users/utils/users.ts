import type { Role, User } from '../api/usersApi';

const normalize = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

/** Por trecho do nome ou e-mail (sem diferenciar acentos) e pelo nível de acesso. */
export function filterUsers(users: User[], search: string, role: Role | null): User[] {
  const term = normalize(search);
  return users.filter(
    (user) =>
      (!role || user.role === role) &&
      (!term || normalize(user.name).includes(term) || normalize(user.email).includes(term)),
  );
}
