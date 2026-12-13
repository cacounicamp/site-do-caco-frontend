import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { DraftBanner } from '@/shared/components/DraftBanner';
import { useAuth } from '@/shared/contexts/AuthContext';
import { useDraft } from '@/shared/hooks/useDraft';
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges';
import { useExamTypes, useSaveExam } from '../../hooks/useExams';
import {
  emptyExamForm,
  examDraftKey,
  examDraftSchema,
  examSchema,
  toCreateExam,
  toExamForm,
  toUpdateExam,
} from '../../schemas/examSchema';
import { ProfessorCombobox } from './ProfessorCombobox';

function FieldError({ error }) {
  if (!error) return null;
  return <p role="alert" className="text-sm text-destructive">{error.message}</p>;
}

/** Monte só enquanto aberto. Sem `exam`, cria uma prova em `subject`. */
export function ExamFormDialog({ exam, subject, onClose }) {
  const isUpdate = Boolean(exam);
  const { user } = useAuth();
  const save = useSaveExam();
  const types = useExamTypes();
  // Na edição, o tipo atual já aparece antes de a lista carregar
  const typeOptions = types.data ?? (exam ? [exam.type] : []);

  const [emptyValues] = useState(emptyExamForm);
  const [initialValues] = useState(() => (exam ? toExamForm(exam) : emptyValues));
  const { register, control, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(examSchema),
    defaultValues: initialValues,
  });
  const { errors } = formState;
  const values = useWatch({ control });

  const { draft, hasDraft, clear } = useDraft({
    key: examDraftKey(user?.id),
    values,
    emptyValues,
    enabled: !isUpdate,
    parse: examDraftSchema.parse,
  });

  // Restaura o rascunho uma única vez, na abertura
  useState(() => draft && reset(draft, { keepDefaultValues: true }));

  const { confirmClose } = useUnsavedChanges(formState.isDirty, { draft: !isUpdate });
  const close = () => confirmClose(onClose);

  const discardDraft = () => {
    clear();
    reset(emptyValues);
  };

  const submit = handleSubmit(async (data) => {
    try {
      await save.mutateAsync(
        exam ? { id: exam.id, input: toUpdateExam(data, exam) } : { input: toCreateExam(data, subject.subjectCode) },
      );
    } catch {
      return; // o erro já foi mostrado; mantém o formulário e o rascunho
    }
    clear();
    onClose();
  });

  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isUpdate ? 'Editar Prova' : 'Adicionar Prova'}</DialogTitle>
          <DialogDescription>{subject.subjectCode} - {subject.name}</DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} noValidate className="space-y-4">
          {hasDraft && <DraftBanner onDiscard={discardDraft} />}

          <div className="space-y-2">
            <Label htmlFor="year">Ano *</Label>
            <Input id="year" type="number" min="1900" max="2100" {...register('year', { valueAsNumber: true })} />
            <FieldError error={errors.year} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="typeId">Tipo de prova *</Label>
            <Controller
              name="typeId"
              control={control}
              render={({ field }) => (
                <select {...field} id="typeId" className="w-full border rounded-md p-2 text-sm bg-background">
                  <option value="">{types.isPending ? 'Carregando...' : 'Selecione o tipo'}</option>
                  {typeOptions.map((type) => (
                    <option key={type.id} value={type.id}>{type.name}</option>
                  ))}
                </select>
              )}
            />
            {types.error && !types.data && (
              <p role="alert" className="text-sm text-destructive">Erro ao carregar os tipos de prova</p>
            )}
            <FieldError error={errors.typeId} />
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium">Professorie (opcional)</p>
            <Controller
              name="professorId"
              control={control}
              render={({ field }) => <ProfessorCombobox value={field.value} onChange={field.onChange} current={exam?.professor} />}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="fileUrl">Link do PDF *</Label>
            <Input id="fileUrl" type="url" placeholder="https://drive.google.com/..." {...register('fileUrl')} />
            <FieldError error={errors.fileUrl} />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={close} disabled={save.isPending}>Cancelar</Button>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? 'Salvando...' : isUpdate ? 'Atualizar Prova' : 'Adicionar Prova'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
