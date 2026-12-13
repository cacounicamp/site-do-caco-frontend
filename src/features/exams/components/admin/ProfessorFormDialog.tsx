import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges';
import type { Professor } from '../../api/examsApi';
import { useSaveProfessor } from '../../hooks/useExams';

const professorSchema = z.object({ name: z.string().trim().min(1, 'Nome é obrigatório') });

interface ProfessorFormDialogProps {
  professor?: Professor;
  onClose: () => void;
  onSaved: (professor: Professor) => void;
}

/** Monte só enquanto aberto. Sem `professor`, cria. */
export function ProfessorFormDialog({ professor, onClose, onSaved }: ProfessorFormDialogProps) {
  const save = useSaveProfessor();
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(professorSchema),
    defaultValues: { name: professor?.name ?? '' },
  });

  const { confirmClose } = useUnsavedChanges(formState.isDirty);
  const close = () => confirmClose(onClose);

  const submit = handleSubmit(async ({ name }) => {
    try {
      const saved = await save.mutateAsync({ id: professor?.id, name });
      onSaved(saved);
      onClose();
    } catch {
      // o erro já foi mostrado
    }
  });

  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>{professor ? 'Editar Professorie' : 'Adicionar Professorie'}</DialogTitle>
          <DialogDescription>O nome aparece nas provas e no filtro do banco.</DialogDescription>
        </DialogHeader>

        {/* Este diálogo abre de dentro do formulário de prova: o envio não pode subir até ele */}
        <form
          noValidate
          className="space-y-4"
          onSubmit={(e) => {
            e.stopPropagation();
            submit(e);
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="professor-name">Nome *</Label>
            <Input id="professor-name" autoFocus {...register('name')} />
            {formState.errors.name && (
              <p role="alert" className="text-sm text-destructive">
                {formState.errors.name.message}
              </p>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={close} disabled={save.isPending}>
              Cancelar
            </Button>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? 'Salvando...' : 'Salvar'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
