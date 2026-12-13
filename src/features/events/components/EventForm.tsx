import { useState } from 'react';
import { Controller, useForm, useWatch, type Control } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Images, Loader2, Save, Trash2 } from 'lucide-react';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { Separator } from '@/shared/ui/separator';
import { Switch } from '@/shared/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/tabs';
import { useToast } from '@/shared/ui/use-toast';
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog';
import { CoverImageField } from '@/shared/components/CoverImageField';
import { DraftBanner } from '@/shared/components/DraftBanner';
import { DateField, TimeField } from '@/shared/components/FormDateFields';
import { MDXEditor } from '@/shared/components/MDXEditor';
import { useAuth } from '@/shared/hooks/useAuth';
import { useDraft } from '@/shared/hooks/useDraft';
import { useImageCropper } from '@/shared/hooks/useImageCropper';
import { useConfirmLeave, useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges';
import { slugify } from '@/shared/utils/slugify';
import type { EventDetail } from '../api/eventsApi';
import { useSaveEvent } from '../hooks/useEvents';
import { EVENT_IMPORTANCE, EVENT_STATUS, EVENT_TYPES } from '../labels';
import {
  emptyEventForm,
  eventDraftKey,
  eventDraftSchema,
  eventSchema,
  toEventForm,
  toEventFormData,
  type EventFormValues,
} from '../schemas/eventSchema';
import { GalleryManager } from './GalleryManager';
import { LocationSelect } from './LocationSelect';

function FieldError({ error }: { error?: { message?: string } }) {
  if (!error) return null;
  return (
    <p role="alert" className="text-sm text-destructive">
      {error.message}
    </p>
  );
}

interface ChoiceFieldProps {
  control: Control<EventFormValues>;
  name: 'type' | 'importance';
  label: string;
  options: [value: string, text: string][];
}

/** Botões de escolha única com aparência de etiqueta. */
function ChoiceField({ control, name, label, options }: ChoiceFieldProps) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">{label}</legend>
          <div className="flex flex-wrap gap-2">
            {options.map(([value, text]) => (
              <button
                key={value}
                type="button"
                aria-pressed={field.value === value}
                onClick={() => field.onChange(value)}
              >
                <Badge variant={field.value === value ? 'default' : 'outline'} className="cursor-pointer">
                  {text}
                </Badge>
              </button>
            ))}
          </div>
        </fieldset>
      )}
    />
  );
}

interface EventFormProps {
  event?: EventDetail;
  onClose: () => void;
  /** Só na edição. */
  onDelete?: (id: string) => void;
}

/** Criação (sem `event`) e edição. `onClose` volta para a lista. */
export function EventForm({ event, onClose, onDelete }: EventFormProps) {
  const isUpdate = Boolean(event);
  const { user } = useAuth();
  const { toast } = useToast();
  const cropper = useImageCropper(event?.coverImage ?? null);
  const saveEvent = useSaveEvent();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const [initialValues] = useState(() => (event ? toEventForm(event) : emptyEventForm));
  const { register, control, handleSubmit, reset, setValue, formState } = useForm({
    resolver: zodResolver(eventSchema),
    defaultValues: initialValues,
  });
  const { errors } = formState;
  const values = useWatch({ control });

  const { draft, hasDraft, clear } = useDraft({
    key: eventDraftKey(user?.id),
    values,
    emptyValues: emptyEventForm,
    enabled: !isUpdate,
    parse: eventDraftSchema.parse,
  });

  // Restaura o rascunho uma única vez, na abertura
  useState(() => draft && reset(draft, { keepDefaultValues: true }));

  // O slug acompanha o título até a pessoa editá-lo
  const [slugEdited, setSlugEdited] = useState(() =>
    event ? Boolean(event.slug) : Boolean(draft && draft.slug !== slugify(draft.title ?? '')),
  );
  // O editor de markdown só lê o valor ao montar; trocar a key o recria
  const [editorKey, setEditorKey] = useState(0);

  const { release } = useUnsavedChanges(formState.isDirty || Boolean(cropper.file) || cropper.isRemoved, {
    draft: !isUpdate,
  });
  // Voltar fecha também a galeria: vale o que estiver pendente em qualquer um
  const confirmLeave = useConfirmLeave();
  const close = () => confirmLeave(onClose);

  const discardDraft = () => {
    clear();
    reset(emptyEventForm);
    cropper.reset();
    setSlugEdited(false);
    setEditorKey((key) => key + 1);
  };

  const submit = handleSubmit(
    async (data) => {
      try {
        await saveEvent.mutateAsync({
          id: event?.id,
          data: toEventFormData(data, { file: cropper.file, removed: cropper.isRemoved }, isUpdate),
        });
      } catch {
        return; // o erro já foi mostrado; mantém o formulário e o rascunho
      }
      clear();
      // Os dados já foram salvos, mas pode haver mídia ainda na fila da galeria
      release();
      close();
    },
    () => toast({ title: 'Campos inválidos', description: 'Verifique os campos marcados.', variant: 'destructive' }),
  );

  const saving = saveEvent.isPending;

  const details = (
    <form onSubmit={submit} noValidate className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        {hasDraft && <DraftBanner onDiscard={discardDraft} />}

        <Card>
          <CardHeader>
            <CardTitle>Informações do Evento</CardTitle>
            <CardDescription>Detalhes principais do evento.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Título *</Label>
              <Input
                id="title"
                placeholder="Ex: Recepção de Caloures"
                {...register('title', {
                  onChange: (e) => {
                    if (!slugEdited) {
                      setValue('slug', slugify(e.target.value), { shouldValidate: formState.isSubmitted });
                    }
                  },
                })}
              />
              <FieldError error={errors.title} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="slug" className="text-xs font-bold text-muted-foreground">
                Slug (URL-Friendly) *
              </Label>
              <Controller
                name="slug"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="slug"
                    placeholder="Ex: recepcao-de-caloures"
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

            <div className="space-y-2">
              <p className="text-sm font-medium">Descrição (Markdown) *</p>
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <MDXEditor
                    editorKey={String(editorKey)}
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="Descreva o evento..."
                    readOnly={saving}
                  />
                )}
              />
              <FieldError error={errors.description} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Data e Horário</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <DateField control={control} name="startDate" label="Data de início *" />
              <TimeField control={control} name="startTime" label="Hora de início (opcional)" placeholder="00:00" />
            </div>

            <div className="flex items-center space-x-2 py-2">
              <Controller
                name="differentDay"
                control={control}
                render={({ field }) => <Switch id="diff-day" checked={field.value} onCheckedChange={field.onChange} />}
              />
              <Label htmlFor="diff-day">Termina em outro dia?</Label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {values.differentDay ? (
                <DateField control={control} name="endDate" label="Data de término *" />
              ) : (
                <div className="hidden md:block" />
              )}
              <TimeField control={control} name="endTime" label="Hora de término (opcional)" placeholder="23:59" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <CoverImageField
          cropper={cropper}
          disabled={saving}
          aspect={16 / 9}
          title="Imagem de Capa"
          description="Opcional, no formato 16:9"
        />

        <Card>
          <CardHeader>
            <CardTitle>Configurações</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Controller
              name="locationId"
              control={control}
              render={({ field }) => (
                <LocationSelect value={field.value} onChange={field.onChange} currentLocation={event?.location} />
              )}
            />

            <Separator />

            <ChoiceField
              control={control}
              name="type"
              label="Tipo"
              options={Object.entries(EVENT_TYPES).map(([value, type]): [string, string] => [value, type.label])}
            />
            <ChoiceField
              control={control}
              name="importance"
              label="Importância"
              options={Object.entries(EVENT_IMPORTANCE)}
            />

            {isUpdate && (
              <div className="space-y-2 pt-2">
                <Label htmlFor="status">Status</Label>
                <select
                  id="status"
                  className="w-full border rounded-md p-2 text-sm bg-background focus-visible:outline-none focus-visible:border-ring/50"
                  {...register('status')}
                >
                  {Object.entries(EVENT_STATUS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </CardContent>
          <CardFooter className="bg-muted/20 border-t p-4 flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={close} disabled={saving}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saving ? 'Salvando...' : 'Salvar'}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </form>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button type="button" variant="ghost" size="sm" onClick={close}>
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </Button>
          <h1 className="text-2xl font-bold tracking-tight">{isUpdate ? 'Editar Evento' : 'Novo Evento'}</h1>
        </div>
        {isUpdate && (
          <Button type="button" variant="destructive" size="sm" onClick={() => setDeleteOpen(true)} disabled={saving}>
            <Trash2 className="w-4 h-4" /> Excluir
          </Button>
        )}
      </div>

      {event ? (
        <Tabs defaultValue="details" className="space-y-4">
          <TabsList className="w-full justify-start rounded-lg h-auto p-1">
            <TabsTrigger value="details" className="px-4 py-2">
              Dados do Evento
            </TabsTrigger>
            <TabsTrigger value="gallery" className="px-4 py-2">
              <Images className="w-4 h-4 mr-2" /> Galeria
            </TabsTrigger>
          </TabsList>
          {/* Fica montado para não perder o recorte e o texto ao olhar a galeria */}
          <TabsContent value="details" forceMount className="mt-0 data-[state=inactive]:hidden">
            {details}
          </TabsContent>
          <TabsContent value="gallery" forceMount className="mt-0 data-[state=inactive]:hidden">
            <GalleryManager eventId={event.id} items={event.gallery} />
          </TabsContent>
        </Tabs>
      ) : (
        details
      )}

      <ConfirmDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Excluir evento?"
        description="Essa ação não pode ser desfeita."
        onConfirm={() => event && onDelete?.(event.id)}
      />
    </div>
  );
}
