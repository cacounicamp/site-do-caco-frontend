import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { Separator } from '@/shared/ui/separator';
import { Textarea } from '@/shared/ui/textarea';
import { DraftBanner } from '@/shared/components/form/DraftBanner';
import { MDXEditor } from '@/shared/components/editor/MDXEditor';
import { useAuth } from '@/shared/hooks/useAuth';
import { useDraft } from '@/shared/hooks/useDraft';
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges';
import { emptyBulletinForm, bulletinDraftSchema, bulletinSchema, toBulletinFormData } from '../schemas/bulletinSchema';
import { slugify } from '@/shared/utils/slugify';
import type { BulletinDetail } from '../api/bulletinsApi';
import { FieldError } from '@/shared/components/form/FieldError';
import { AddressSection } from '@/shared/components/form/AddressSection';
import { PreviewDialog } from '@/shared/components/PreviewDialog';

interface BulletinFormProps {
  bulletin?: BulletinDetail;
  onSave: (data: FormData) => Promise<unknown>;
  onClose: () => void;
  saving: boolean;
}

/**
 * Formulário de criação (sem `bulletin`) e edição. `onSave` recebe o FormData e deve
 * rejeitar em caso de erro; `onClose` volta para a lista.
 */
export function BulletinForm({ bulletin, onSave, onClose, saving }: BulletinFormProps) {
  const isUpdate = Boolean(bulletin);
  const { user } = useAuth();

  const initialValues = bulletin
    ? {
        title: bulletin.title ?? '',
        slug: bulletin.slug ?? '',
        summary: bulletin.summary ?? '',
        content: bulletin.content ?? '',
      }
    : emptyBulletinForm;

  const { control, handleSubmit, reset, setValue, formState } = useForm({
    resolver: zodResolver(bulletinSchema),
    defaultValues: initialValues,
  });
  const { errors } = formState;
  const values = useWatch({ control });

  const { draft, hasDraft, clear } = useDraft({
    // Chave antiga, para não perder um rascunho em andamento
    key: `news:create:${user?.id}`,
    values,
    emptyValues: emptyBulletinForm,
    enabled: !isUpdate,
    parse: bulletinDraftSchema.parse,
    onRestore: (saved) => reset(saved, { keepDefaultValues: true }),
  });

  // O slug acompanha o título até a pessoa editá-lo
  const [slugEdited, setSlugEdited] = useState(() =>
    bulletin ? Boolean(bulletin.slug) : Boolean(draft && draft.slug !== slugify(draft.title ?? '')),
  );
  // O editor de markdown só lê o valor ao montar; trocar a key o recria
  const [editorKey, setEditorKey] = useState(0);

  const { confirmClose, release } = useUnsavedChanges(formState.isDirty, {
    draft: !isUpdate,
  });
  const close = () => confirmClose(onClose);

  const discardDraft = () => {
    clear();
    reset(emptyBulletinForm);
    setSlugEdited(false);
    setEditorKey((key) => key + 1);
  };

  const submit = handleSubmit(async (data) => {
    try {
      await onSave(toBulletinFormData(data));
    } catch {
      return; // o erro já foi mostrado; mantém o formulário e o rascunho
    }
    clear();
    release();
    onClose();
  });

  return (
    <div className="space-y-6 mb-12">
      <div className="flex items-center gap-4">
        <Button type="button" variant="ghost" size="sm" onClick={close} disabled={saving} className="-ml-3">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar
        </Button>
        <h2 className="text-2xl font-bold">{isUpdate ? 'Editar informe' : 'Novo informe'}</h2>
      </div>

      <Separator />

      {hasDraft && <DraftBanner onDiscard={discardDraft} />}

      <form onSubmit={submit} noValidate className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Informações Básicas</CardTitle>
            <CardDescription>Preenchimento obrigatório dos dados principais</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Título *</Label>
              <Controller
                name="title"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="title"
                    placeholder="Digite o título do informe"
                    disabled={saving}
                    onChange={(e) => {
                      field.onChange(e.target.value);
                      if (!slugEdited) {
                        setValue('slug', slugify(e.target.value), { shouldValidate: formState.isSubmitted });
                      }
                    }}
                  />
                )}
              />
              <FieldError error={errors.title} />
            </div>

            <AddressSection invalid={Boolean(errors.slug)}>
              <div className="space-y-2">
                <Label htmlFor="slug">Endereço *</Label>
                <Controller
                  name="slug"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      id="slug"
                      placeholder="Ex: meu-informe-importante"
                      disabled={saving}
                      className="font-mono text-sm"
                      onChange={(e) => {
                        setSlugEdited(true);
                        field.onChange(slugify(e.target.value));
                      }}
                    />
                  )}
                />
                <FieldError error={errors.slug} />
              </div>
            </AddressSection>

            <div className="space-y-2">
              <Label htmlFor="summary">Subtítulo *</Label>
              <Controller
                name="summary"
                control={control}
                render={({ field }) => (
                  <Textarea
                    {...field}
                    id="summary"
                    rows={3}
                    placeholder="Aparece abaixo do título e na lista"
                    disabled={saving}
                  />
                )}
              />
              <FieldError error={errors.summary} />
              <p className="text-xs text-muted-foreground">{values.summary?.length ?? 0}/200 caracteres recomendados</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Conteúdo do informe *</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="max-md:-mx-6">
              <Controller
                name="content"
                control={control}
                render={({ field }) => (
                  <MDXEditor
                    className="max-md:!rounded-none max-md:!border-x-0"
                    editorKey={String(editorKey)}
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="Escreva o conteúdo do informe..."
                    readOnly={saving}
                  />
                )}
              />
            </div>
            <FieldError error={errors.content} />
          </CardContent>
        </Card>

        <Separator />

        <div className="flex justify-between gap-4 pt-4">
          <Button type="button" variant="outline" onClick={close} disabled={saving}>
            Cancelar
          </Button>
          <div className="flex gap-2">
            <PreviewDialog title={values.title ?? ''} subtitle={values.summary} content={values.content ?? ''} />
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="animate-spin" />}
              {saving ? 'Salvando...' : 'Salvar informe'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
