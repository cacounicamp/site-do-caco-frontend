import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog';
import { Spinner } from '@/shared/components/Spinner';
import { useConfirmLeave, useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges';
import { useDeleteExamType, useExamTypes, useSaveExamType } from '../../hooks/useExams';
import { examTypeSchema } from '../../schemas/examTypeSchema';

/** Criação (sem `type`) e edição de um tipo. Monte com uma `key` por tipo. */
function ExamTypeForm({ type, onDone }) {
  const save = useSaveExamType();
  const { register, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(examTypeSchema),
    defaultValues: { name: type?.name ?? '', displayOrder: type?.displayOrder },
  });
  const { errors } = formState;
  const { confirmClose } = useUnsavedChanges(formState.isDirty);

  const submit = handleSubmit(async (input) => {
    try {
      await save.mutateAsync({ id: type?.id, input });
    } catch {
      return; // o erro já foi mostrado; mantém o formulário preenchido
    }
    if (type) onDone();
    else reset();
  });

  return (
    <form onSubmit={submit} noValidate className="space-y-3 border-t pt-4">
      <div className="grid grid-cols-[1fr_6rem] gap-3">
        <div className="space-y-2">
          <Label htmlFor="exam-type-name">{type ? 'Editar tipo' : 'Novo tipo'}</Label>
          <Input id="exam-type-name" placeholder="Ex: P4" maxLength={60} {...register('name')} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="exam-type-order">Ordem</Label>
          <Input
            id="exam-type-order"
            type="number"
            {...register('displayOrder', { setValueAs: (value) => (value === '' || value == null ? undefined : Number(value)) })}
          />
        </div>
      </div>
      {(errors.name || errors.displayOrder) && (
        <p role="alert" className="text-sm text-destructive">{errors.name?.message ?? errors.displayOrder.message}</p>
      )}
      <div className="flex justify-end gap-2">
        {type && <Button type="button" variant="ghost" onClick={() => confirmClose(onDone)}>Cancelar edição</Button>}
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? 'Salvando...' : type ? 'Salvar' : 'Adicionar'}
        </Button>
      </div>
    </form>
  );
}

/** Monte só enquanto aberto. */
export function ExamTypesDialog({ onClose }) {
  const types = useExamTypes();
  const remove = useDeleteExamType();
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const confirmLeave = useConfirmLeave();

  return (
    <Dialog open onOpenChange={(open) => !open && confirmLeave(onClose)}>
      <DialogContent className="sm:max-w-[450px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Tipos de prova</DialogTitle>
          <DialogDescription>Aparecem no filtro e no cadastro de provas, na ordem indicada.</DialogDescription>
        </DialogHeader>

        {types.error && !types.data ? (
          <p role="alert" className="text-sm text-destructive">{types.error.message}</p>
        ) : !types.data ? (
          <Spinner />
        ) : (
          <ul className="space-y-2">
            {types.data.map((type) => (
              <li key={type.id} className="flex items-center gap-2 rounded-md border px-3 py-1.5">
                <span className="w-6 text-xs text-muted-foreground">{type.displayOrder}</span>
                <span className="flex-1 min-w-0 truncate text-sm font-medium">{type.name}</span>
                <Button type="button" variant="ghost" size="sm" onClick={() => editing?.id !== type.id && confirmLeave(() => setEditing(type))} aria-label={`Editar ${type.name}`}>
                  <Pencil size={14} />
                </Button>
                <Button type="button" variant="ghost" size="sm" className="text-destructive" onClick={() => setDeleting(type)} aria-label={`Excluir ${type.name}`}>
                  <Trash2 size={14} />
                </Button>
              </li>
            ))}
          </ul>
        )}

        <ExamTypeForm key={editing?.id ?? 'new'} type={editing} onDone={() => setEditing(null)} />

        <ConfirmDeleteDialog
          open={deleting !== null}
          onOpenChange={(open) => !open && setDeleting(null)}
          title="Excluir tipo de prova?"
          description={`"${deleting?.name}" será removido. Essa ação não pode ser desfeita.`}
          onConfirm={() =>
            remove.mutate(deleting.id, {
              onSuccess: () => setEditing((current) => (current?.id === deleting.id ? null : current)),
            })
          }
        />
      </DialogContent>
    </Dialog>
  );
}
