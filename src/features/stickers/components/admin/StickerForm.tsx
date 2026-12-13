import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { Textarea } from '@/shared/ui/textarea';
import { DraftBanner } from '@/shared/components/DraftBanner';
import { useAuth } from '@/shared/hooks/useAuth';
import { useDraft } from '@/shared/hooks/useDraft';
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges';
import type { Sticker } from '../../api/stickersApi';
import { useSaveSticker } from '../../hooks/useStickers';
import {
  emptyStickerDraft,
  stickerDraftKey,
  stickerDraftSchema,
  stickerSchema,
  toStickerForm,
  toStickerFormData,
} from '../../schemas/stickerSchema';
import { EventPicker } from './EventPicker';
import { StickerImageInput } from './StickerImageInput';

function FieldError({ error }: { error?: { message?: string } }) {
  if (!error) return null;
  return (
    <p role="alert" className="text-sm text-destructive">
      {error.message}
    </p>
  );
}

interface StickerFormProps {
  sticker?: Sticker;
  onClose: () => void;
}

/** Criação (sem `sticker`) e edição. `onClose` volta para a lista. */
export function StickerForm({ sticker, onClose }: StickerFormProps) {
  const isUpdate = Boolean(sticker);
  const { user } = useAuth();
  const save = useSaveSticker();

  const [initialValues] = useState(() => toStickerForm(sticker));
  const { register, control, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(stickerSchema(isUpdate)),
    defaultValues: initialValues,
  });
  const { errors } = formState;
  const { name = '', description = '', originEventId = '' } = useWatch({ control });

  const { draft, hasDraft, clear } = useDraft({
    key: stickerDraftKey(user?.id),
    values: { name, description, originEventId },
    emptyValues: emptyStickerDraft,
    enabled: !isUpdate,
    parse: stickerDraftSchema.parse,
  });

  // Restaura o rascunho uma única vez, na abertura
  useState(() => draft && reset({ ...draft, image: null }, { keepDefaultValues: true }));

  const { confirmClose } = useUnsavedChanges(formState.isDirty, { draft: !isUpdate });
  const close = () => confirmClose(onClose);

  const discardDraft = () => {
    clear();
    reset(toStickerForm());
  };

  const submit = handleSubmit(async (data) => {
    try {
      await save.mutateAsync({ id: sticker?.id, data: toStickerFormData(data, isUpdate) });
    } catch {
      return; // o erro já foi mostrado; mantém o formulário e o rascunho
    }
    clear();
    onClose();
  });

  const saving = save.isPending;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={close}>
          <ArrowLeft className="w-4 h-4" /> Voltar
        </Button>
        <h1 className="text-2xl font-bold tracking-tight">{isUpdate ? 'Editar Figurinha' : 'Nova Figurinha'}</h1>
      </div>

      <form onSubmit={submit} noValidate className="space-y-6">
        {hasDraft && <DraftBanner onDiscard={discardDraft} />}

        <Card>
          <CardHeader>
            <CardTitle>Informações Básicas</CardTitle>
            <CardDescription>Imagens quadradas (1:1) com fundo transparente ficam melhores.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col lg:flex-row gap-6">
            <Controller
              name="image"
              control={control}
              render={({ field, fieldState }) => (
                <StickerImageInput
                  value={field.value}
                  onChange={field.onChange}
                  currentUrl={sticker?.imageUrl}
                  error={fieldState.error}
                  disabled={saving}
                />
              )}
            />

            <div className="flex-1 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome da figurinha *</Label>
                <Input id="name" placeholder="Ex: Balão de Programação" maxLength={120} {...register('name')} />
                <p className="text-xs text-muted-foreground">{name.length}/120 caracteres</p>
                <FieldError error={errors.name} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Descrição</Label>
                <Textarea
                  id="description"
                  rows={4}
                  maxLength={600}
                  className="resize-none"
                  {...register('description')}
                />
                <p className="text-xs text-muted-foreground">{description.length}/600 caracteres</p>
                <FieldError error={errors.description} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Evento relacionado (opcional)</CardTitle>
            <CardDescription>Escolha um evento para associar a esta figurinha</CardDescription>
          </CardHeader>
          <CardContent>
            <Controller
              name="originEventId"
              control={control}
              render={({ field }) => (
                <EventPicker value={field.value} onChange={field.onChange} current={sticker?.originEvent} />
              )}
            />
          </CardContent>
        </Card>

        <div className="flex flex-col-reverse sm:flex-row gap-2 sm:justify-end">
          <Button type="button" variant="outline" onClick={close} disabled={saving}>
            Cancelar
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? 'Salvando...' : isUpdate ? 'Salvar Alterações' : 'Criar Figurinha'}
          </Button>
        </div>
      </form>
    </div>
  );
}
