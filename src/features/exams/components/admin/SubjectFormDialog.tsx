import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { DraftBanner } from '@/shared/components/DraftBanner';
import { useAuth } from '@/shared/hooks/useAuth';
import { useDraft } from '@/shared/hooks/useDraft';
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges';
import { useCreateSubject } from '../../hooks/useExams';
import {
  emptySubjectForm,
  subjectDraftKey,
  subjectDraftSchema,
  subjectSchema,
  toSubjectCode,
} from '../../schemas/subjectSchema';

function FieldError({ error }: { error?: { message?: string } }) {
  if (!error) return null;
  return (
    <p role="alert" className="text-sm text-destructive">
      {error.message}
    </p>
  );
}

interface SubjectFormDialogProps {
  onClose: () => void;
  onCreated: (subjectCode: string) => void;
}

/** Monte só enquanto aberto. */
export function SubjectFormDialog({ onClose, onCreated }: SubjectFormDialogProps) {
  const { user } = useAuth();
  const create = useCreateSubject();
  const { register, control, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(subjectSchema),
    defaultValues: emptySubjectForm,
  });
  const { errors } = formState;
  const values = useWatch({ control });

  const { draft, hasDraft, clear } = useDraft({
    key: subjectDraftKey(user?.id),
    values,
    emptyValues: emptySubjectForm,
    parse: subjectDraftSchema.parse,
  });

  // Restaura o rascunho uma única vez, na abertura
  useState(() => draft && reset(draft, { keepDefaultValues: true }));

  const { confirmClose } = useUnsavedChanges(formState.isDirty, { draft: true });
  const close = () => confirmClose(onClose);

  const submit = handleSubmit(async (data) => {
    try {
      const subject = await create.mutateAsync(data);
      onCreated(subject.subjectCode);
    } catch {
      return; // o erro já foi mostrado; mantém o formulário e o rascunho
    }
    clear();
    onClose();
  });

  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Adicionar Nova Disciplina</DialogTitle>
          <DialogDescription>As provas são organizadas por disciplina.</DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} noValidate className="space-y-4">
          {hasDraft && (
            <DraftBanner
              onDiscard={() => {
                clear();
                reset(emptySubjectForm);
              }}
            />
          )}

          <div className="space-y-2">
            <Label htmlFor="subjectCode">Código da disciplina *</Label>
            <Controller
              name="subjectCode"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  id="subjectCode"
                  placeholder="Ex: MC102"
                  maxLength={20}
                  className="font-mono"
                  onChange={(e) => field.onChange(toSubjectCode(e.target.value))}
                />
              )}
            />
            <FieldError error={errors.subjectCode} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="subject-name">Nome da disciplina *</Label>
            <Input id="subject-name" placeholder="Ex: Algoritmos e Programação" maxLength={100} {...register('name')} />
            <FieldError error={errors.name} />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={close} disabled={create.isPending}>
              Cancelar
            </Button>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending ? 'Criando...' : 'Criar Disciplina'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
