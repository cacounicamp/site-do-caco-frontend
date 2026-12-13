import { describe, expect, it } from 'vitest';
import { canEdit, isAdmin, isSuperAdmin } from './roles';

describe('papéis', () => {
  it.each([
    [undefined, false, false, false],
    ['STUDENT', false, false, false],
    ['EDITOR', true, false, false],
    ['ADMIN', true, true, false],
    ['SUPER_ADMIN', true, true, true],
  ] as const)('%s', (role, edit, admin, superAdmin) => {
    expect([canEdit(role), isAdmin(role), isSuperAdmin(role)]).toEqual([edit, admin, superAdmin]);
  });
});
