import { useState } from 'react';
import { Loader2, ShieldCheck } from 'lucide-react';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { Label } from '@/shared/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import type { User } from '../api/usersApi';
import { useChangeRole } from '../hooks/useUsers';
import { ASSIGNABLE_ROLES, ROLES } from '../labels';

/** Monte só enquanto aberto. */
export function ChangeRoleDialog({ user, onClose }: { user: User; onClose: () => void }) {
  const changeRole = useChangeRole();
  const [role, setRole] = useState(user.role);

  // O Select entrega texto: só aceita um dos acessos oferecidos
  const selectRole = (value: string) => {
    const next = ASSIGNABLE_ROLES.find((option) => option === value);
    if (next) setRole(next);
  };

  const confirm = () => changeRole.mutate({ id: user.id, role }, { onSuccess: onClose });

  return (
    <Dialog open onOpenChange={(open) => !open && !changeRole.isPending && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-primary" />
            Alterar acesso
          </DialogTitle>
          <DialogDescription>
            Altere o nível de acesso de <span className="font-semibold text-foreground">{user.name}</span>.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Acesso atual:</span>
            <Badge variant="outline">{ROLES[user.role].label}</Badge>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="new-role">Novo acesso</Label>
            <Select value={role} onValueChange={selectRole}>
              <SelectTrigger id="new-role">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ASSIGNABLE_ROLES.map((value) => (
                  <SelectItem key={value} value={value}>
                    {ROLES[value].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={onClose} disabled={changeRole.isPending}>
            Cancelar
          </Button>
          <Button onClick={confirm} disabled={changeRole.isPending || role === user.role}>
            {changeRole.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {changeRole.isPending ? 'Salvando...' : 'Confirmar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
