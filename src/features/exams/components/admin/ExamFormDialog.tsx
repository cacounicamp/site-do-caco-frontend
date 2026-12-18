import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { DraftBanner } from '@/shared/components/form/DraftBanner';
import { useAuth } from '@/shared/hooks/useAuth';
import { useDraft } from '@/shared/hooks/useDraft';
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges';
import type { Exam, Subject } from '../../api/examsApi';
import { useSaveExam } from '../../hooks/useExams';
import {
  emptyExamForm,
  examDraftKey,
  examDraftSchema,
  examSchema,
  toCreateExam,
  toExamForm,
  toUpdateExam,
} from '../../schemas/examSchema';
import { ExamTypePicker } from './ExamTypePicker';
import { ProfessorCombobox } from './ProfessorCombobox';
import { FieldError } from '@/shared/components/form/FieldError';

interface ExamFormDialogProps {
  exam?: Exam;
  subject: Subject;
  onClose: () => void;
}

/** Monte só enquanto aberto. Sem `exam`, cria uma prova em `subject`. */
export function ExamFormDialog({ exam, subject, onClose }: ExamFormDialogProps) {
  const isUpdate = Boolean(exam);
  const { user } = useAuth();
  const save = useSaveExam();

  const [emptyValues] = useState(emptyExamForm);
  const [initialValues] = useState(() => (exam ? toExamForm(exam) : emptyValues));
  const { register, control, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(examSchema),
    defaultValues: initialValues,
  });
  const { errors } = formState;
  const values = useWatch({ control });

  const { hasDraft, clear } = useDraft({
    key: examDraftKey(user?.id),
    values,
    emptyValues,
    enabled: !isUpdate,
    parse: examDraftSchema.parse,
    onRestore: (saved) => reset(saved, { keepDefaultValues: true }),
  });

  const { confirmClose, release } = useUnsavedChanges(formState.isDirty, { draft: !isUpdate });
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
    release();
    onClose();
  });

  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isUpdate ? 'Editar Prova' : 'Adicionar Prova'}</DialogTitle>
          <DialogDescription>
            {subject.subjectCode} - {subject.name}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} noValidate className="space-y-4">
          {hasDraft && <DraftBanner onDiscard={discardDraft} />}

          <div className="space-y-2">
            <Label htmlFor="year">Ano (opcional)</Label>
            <Input
              id="year"
              type="number"
              min="1900"
              max="2100"
              {...register('year', { setValueAs: (value) => (value === '' || value == null ? null : Number(value)) })}
            />
            <FieldError error={errors.year} />
          </div>

          <div className="space-y-2">
            <p id="typeId-label" className="text-sm font-medium">
              Tipo de prova *
            </p>
            <Controller
              name="typeId"
              control={control}
              render={({ field }) => (
                <ExamTypePicker value={field.value} onChange={field.onChange} labelledBy="typeId-label" />
              )}
            />
            <FieldError error={errors.typeId} />
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium">Professorie (opcional)</p>
            <Controller
              name="professorId"
              control={control}
              render={({ field }) => (
                <ProfessorCombobox value={field.value} onChange={field.onChange} current={exam?.professor} />
              )}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="fileUrl">Link do PDF *</Label>
            <Input id="fileUrl" type="url" placeholder="https://drive.google.com/..." {...register('fileUrl')} />
            <FieldError error={errors.fileUrl} />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={close} disabled={save.isPending}>
              Cancelar
            </Button>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? 'Salvando...' : isUpdate ? 'Atualizar Prova' : 'Adicionar Prova'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
