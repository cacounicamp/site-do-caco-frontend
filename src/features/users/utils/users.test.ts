import { describe, expect, it } from 'vitest';
import type { User } from '../api/usersApi';
import { filterUsers } from './users';

const user = (name: string, role: User['role']) => ({ name, role, email: `${name[0]}@x.com` }) as User;
const users = [user('João', 'ADMIN'), user('Maria', 'STUDENT')];

describe('filterUsers', () => {
  it('busca por nome sem acento, por e-mail e por nível', () => {
    expect(filterUsers(users, 'joao', null)).toEqual([users[0]]);
    expect(filterUsers(users, 'm@x', null)).toEqual([users[1]]);
    expect(filterUsers(users, '', 'ADMIN')).toEqual([users[0]]);
    expect(filterUsers(users, 'maria', 'ADMIN')).toEqual([]);
  });
});
