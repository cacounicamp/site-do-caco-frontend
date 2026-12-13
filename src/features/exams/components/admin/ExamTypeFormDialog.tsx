import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges';
import type { ExamType } from '../../api/examsApi';
import { useSaveExamType } from '../../hooks/useExams';
import { examTypeSchema } from '../../schemas/examTypeSchema';

interface ExamTypeFormDialogProps {
  type?: ExamType;
  onClose: () => void;
  onSaved: (type: ExamType) => void;
}

/** Monte só enquanto aberto. Sem `type`, cria. */
export function ExamTypeFormDialog({ type, onClose, onSaved }: ExamTypeFormDialogProps) {
  const save = useSaveExamType();
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(examTypeSchema),
    defaultValues: { name: type?.name ?? '', displayOrder: type?.displayOrder },
  });
  const { errors } = formState;
  const { confirmClose } = useUnsavedChanges(formState.isDirty);
  const close = () => confirmClose(onClose);

  const submit = handleSubmit(async (input) => {
    try {
      const saved = await save.mutateAsync({ id: type?.id, input });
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
          <DialogTitle>{type ? 'Editar tipo de prova' : 'Adicionar tipo de prova'}</DialogTitle>
          <DialogDescription>Aparece nas provas e no filtro do banco.</DialogDescription>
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
            <Label htmlFor="exam-type-name">Nome *</Label>
            <Input id="exam-type-name" autoFocus placeholder="Ex: P4" maxLength={60} {...register('name')} />
            {errors.name && (
              <p role="alert" className="text-sm text-destructive">
                {errors.name.message}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="exam-type-order">Posição na lista (opcional)</Label>
            <Input
              id="exam-type-order"
              type="number"
              {...register('displayOrder', {
                setValueAs: (value) => (value === '' || value == null ? undefined : Number(value)),
              })}
            />
            {errors.displayOrder && (
              <p role="alert" className="text-sm text-destructive">
                {errors.displayOrder.message}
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
