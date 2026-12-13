import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Plus, Save } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { DraftBanner } from '@/shared/components/DraftBanner';
import { useAuth } from '@/shared/hooks/useAuth';
import { useDraft } from '@/shared/hooks/useDraft';
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges';
import { COURSES } from '@/shared/utils/courses';
import type { WhatsAppGroup } from '../api/whatsappGroupsApi';
import { useSaveWhatsAppGroup } from '../hooks/useWhatsAppGroups';
import {
  emptyWhatsAppGroupForm,
  toWhatsAppGroupForm,
  toWhatsAppGroupInput,
  whatsappGroupDraftKey,
  whatsappGroupDraftSchema,
  whatsappGroupSchema,
} from '../schemas/whatsappGroupSchema';

function FieldError({ error }: { error?: { message?: string } }) {
  if (!error) return null;
  return (
    <p role="alert" className="text-sm text-destructive">
      {error.message}
    </p>
  );
}

interface WhatsAppGroupFormProps {
  group: WhatsAppGroup | null;
  onClose: () => void;
}

/** Criação (sem `group`) e edição. Monte com uma `key` por grupo. */
export function WhatsAppGroupForm({ group, onClose }: WhatsAppGroupFormProps) {
  const isUpdate = Boolean(group);
  const { user } = useAuth();
  const save = useSaveWhatsAppGroup();

  const [emptyValues] = useState(emptyWhatsAppGroupForm);
  const [initialValues] = useState(() => (group ? toWhatsAppGroupForm(group) : emptyValues));
  const { register, control, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(whatsappGroupSchema),
    defaultValues: initialValues,
  });
  const { errors } = formState;
  const values = useWatch({ control });

  const { draft, hasDraft, clear } = useDraft({
    key: whatsappGroupDraftKey(user?.id),
    values,
    emptyValues,
    enabled: !isUpdate,
    parse: whatsappGroupDraftSchema.parse,
  });

  // Restaura o rascunho uma única vez, na abertura
  useState(() => draft && reset(draft, { keepDefaultValues: true }));

  const { confirmClose } = useUnsavedChanges(formState.isDirty, { draft: !isUpdate });

  const discardDraft = () => {
    clear();
    reset(emptyValues);
  };

  const submit = handleSubmit(async (data) => {
    try {
      await save.mutateAsync({ id: group?.id, input: toWhatsAppGroupInput(data) });
    } catch {
      return; // o erro já foi mostrado; mantém o formulário preenchido
    }
    if (isUpdate) onClose();
    else discardDraft();
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isUpdate ? 'Editar grupo' : 'Novo grupo'}</CardTitle>
        <CardDescription>Defina o curso, o ano de ingresso e o link do grupo de WhatsApp.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} noValidate className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {hasDraft && (
            <div className="md:col-span-4">
              <DraftBanner onDiscard={discardDraft} />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="group-course">Curso</Label>
            <Controller
              name="course"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="group-course">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(COURSES).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FieldError error={errors.course} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="group-year">Ano de ingresso</Label>
            <Input id="group-year" type="number" min="2000" max="2100" {...register('entryYear')} />
            <FieldError error={errors.entryYear} />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="group-link">Link do grupo</Label>
            <Input
              id="group-link"
              type="url"
              placeholder="https://chat.whatsapp.com/..."
              {...register('whatsappLink')}
            />
            <FieldError error={errors.whatsappLink} />
          </div>

          <div className="md:col-span-4 flex flex-col sm:flex-row gap-2 justify-end pt-2">
            {isUpdate && (
              <Button type="button" variant="ghost" onClick={() => confirmClose(onClose)}>
                Cancelar edição
              </Button>
            )}
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isUpdate ? (
                <Save className="h-4 w-4" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              {save.isPending ? 'Salvando...' : isUpdate ? 'Salvar alterações' : 'Criar grupo'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
