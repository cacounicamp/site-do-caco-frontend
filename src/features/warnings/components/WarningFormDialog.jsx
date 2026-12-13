import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { Label } from '@/shared/ui/label';
import { Textarea } from '@/shared/ui/textarea';
import { DatePicker } from '@/shared/components/DatePicker';
import { DraftBanner } from '@/shared/components/DraftBanner';
import { TimeInput } from '@/shared/components/TimeInput';
import { useAuth } from '@/shared/contexts/AuthContext';
import { useDraft } from '@/shared/hooks/useDraft';
import { useSaveWarning } from '../hooks/useWarnings';
import { emptyWarningForm, toWarningForm, toWarningInput, warningDraftSchema, warningSchema } from '../schemas/warningSchema';
import { SeveritySelector } from './SeveritySelector';
import { WarningAlert } from './WarningAlert';

/** Criação (sem `warning`) e edição. Monte só enquanto estiver aberto. */
export function WarningFormDialog({ warning, onClose }) {
  const isUpdate = Boolean(warning);
  const { user } = useAuth();
  const saveWarning = useSaveWarning();

  const { control, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(warningSchema),
    defaultValues: warning ? toWarningForm(warning) : emptyWarningForm,
  });
  const { errors } = formState;
  const values = useWatch({ control });

  const { draft, hasDraft, clear } = useDraft({
    key: `warning:create:${user?.id}`,
    values,
    emptyValues: emptyWarningForm,
    enabled: !isUpdate,
    parse: warningDraftSchema.parse,
  });

  // Restaura o rascunho uma única vez, na abertura
  useState(() => draft && reset(draft, { keepDefaultValues: true }));

  const discardDraft = () => {
    clear();
    reset(emptyWarningForm);
  };

  const submit = handleSubmit(async (data) => {
    try {
      await saveWarning.mutateAsync({ id: warning?.id, input: toWarningInput(data) });
    } catch {
      return; // o erro já foi mostrado; mantém o formulário preenchido
    }
    clear();
    onClose();
  });

  const saving = saveWarning.isPending;

  const dateField = (name, label) => (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <DatePicker
          label={label}
          value={field.value}
          onChange={(date) => field.onChange(date ?? null)}
          error={errors[name]?.message}
        />
      )}
    />
  );

  const timeField = (name, label, placeholder) => (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <TimeInput
          label={label}
          placeholder={placeholder}
          value={field.value}
          onChange={field.onChange}
          error={errors[name]?.message}
        />
      )}
    />
  );

  return (
    <Dialog open onOpenChange={(open) => !open && !saving && onClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto w-[95vw] sm:w-full">
        <DialogHeader>
          <DialogTitle>{isUpdate ? 'Editar Aviso' : 'Criar Novo Aviso'}</DialogTitle>
          <DialogDescription>O aviso aparece na página inicial durante o período escolhido.</DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} noValidate className="space-y-4 sm:space-y-6">
          {hasDraft && <DraftBanner onDiscard={discardDraft} />}

          <div className="space-y-2">
            <Label htmlFor="markdownText">Texto do aviso (Markdown)</Label>
            <Controller
              name="markdownText"
              control={control}
              render={({ field }) => (
                <Textarea
                  {...field}
                  id="markdownText"
                  rows={6}
                  placeholder="**Atenção:** Este é um exemplo de aviso com *markdown*"
                  disabled={saving}
                />
              )}
            />
            {errors.markdownText && <p role="alert" className="text-sm text-destructive">{errors.markdownText.message}</p>}
            <p className="text-xs text-muted-foreground">
              Você pode usar negrito (**texto**), itálico (*texto*), links ([texto](url)), etc.
            </p>
          </div>

          <Controller
            name="severityLevel"
            control={control}
            render={({ field }) => <SeveritySelector value={field.value} onChange={field.onChange} />}
          />

          <div className="grid md:grid-cols-2 gap-4">
            {dateField('startDate', 'Data de início')}
            {timeField('startTime', 'Hora de início (opcional)', '00:00')}
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {dateField('endDate', 'Data de término')}
            {timeField('endTime', 'Hora de término (opcional)', '23:59')}
          </div>

          {values.markdownText && (
            <div className="space-y-2">
              <p className="text-sm font-medium">Prévia</p>
              <WarningAlert warning={values} />
            </div>
          )}

          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Salvando...' : isUpdate ? 'Atualizar' : 'Criar'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
