import { useState, type ChangeEvent } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Plus } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { useToast } from '@/shared/ui/use-toast';
import { DraftBanner } from '@/shared/components/DraftBanner';
import { useAuth } from '@/shared/hooks/useAuth';
import { useDraft } from '@/shared/hooks/useDraft';
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges';
import { extractUrlFromIframe } from '@/shared/lib/utils';
import type { Location } from '../api/locationsApi';
import { useSaveLocation } from '../hooks/useLocations';
import { emptyLocationForm, locationDraftSchema, locationSchema, toLocationInput } from '../schemas/locationSchema';

function FieldError({ error }: { error?: { message?: string } }) {
  if (!error) return null;
  return (
    <p role="alert" className="text-sm text-destructive">
      {error.message}
    </p>
  );
}

interface LocationFormProps {
  location: Location | null;
  onClose: () => void;
}

/** Criação (sem `location`) e edição. Monte com uma `key` por local. */
export function LocationForm({ location, onClose }: LocationFormProps) {
  const isUpdate = Boolean(location);
  const { user } = useAuth();
  const { toast } = useToast();
  const saveLocation = useSaveLocation();

  const { register, control, handleSubmit, reset, setValue, formState } = useForm({
    resolver: zodResolver(locationSchema),
    defaultValues: location
      ? { name: location.name, address: location.address ?? '', locationUrl: location.locationUrl ?? '' }
      : emptyLocationForm,
  });
  const { errors } = formState;
  const values = useWatch({ control });

  const { draft, hasDraft, clear } = useDraft({
    key: `location:create:${user?.id}`,
    values,
    emptyValues: emptyLocationForm,
    enabled: !isUpdate,
    parse: locationDraftSchema.parse,
  });

  // Restaura o rascunho uma única vez, na abertura
  useState(() => draft && reset(draft, { keepDefaultValues: true }));

  const { confirmClose } = useUnsavedChanges(formState.isDirty, { draft: !isUpdate });

  const discardDraft = () => {
    clear();
    reset(emptyLocationForm);
  };

  const submit = handleSubmit(async (data) => {
    try {
      await saveLocation.mutateAsync({ id: location?.id, input: toLocationInput(data) });
    } catch {
      return; // o erro já foi mostrado; mantém o formulário preenchido
    }
    if (isUpdate) onClose();
    else discardDraft();
  });

  // Quem cola o código do Google Maps quer só o link que está dentro dele
  const extractMapUrl = (e: ChangeEvent<HTMLInputElement>) => {
    const url = extractUrlFromIframe(e.target.value);
    if (url === e.target.value) return;
    setValue('locationUrl', url);
    toast({ title: 'Link do mapa extraído do código iframe' });
  };

  const saving = saveLocation.isPending;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isUpdate ? 'Editar local' : 'Novo local'}</CardTitle>
        <CardDescription>
          {isUpdate ? 'As alterações valem para todos os eventos que usam este local.' : 'Só o nome é obrigatório.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} noValidate className="space-y-3">
          {hasDraft && <DraftBanner onDiscard={discardDraft} />}

          <div className="space-y-2">
            <Label htmlFor="location-name">Nome</Label>
            <Input id="location-name" placeholder="Ex: Auditório do IC" {...register('name')} />
            <FieldError error={errors.name} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="location-address">Endereço</Label>
            <Input
              id="location-address"
              placeholder="Ex: Av. Albert Einstein, 1251 - Cidade Universitária, Campinas - SP"
              {...register('address')}
            />
            <FieldError error={errors.address} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="location-url">Link do mapa</Label>
            <Input
              id="location-url"
              placeholder="Cole o link ou iframe do Google Maps"
              {...register('locationUrl', { onChange: extractMapUrl })}
            />
            <FieldError error={errors.locationUrl} />
            <p className="text-xs text-muted-foreground">
              Para o mapa aparecer na página do evento, use o código de "Incorporar um mapa" do Google Maps.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 justify-end pt-2">
            {isUpdate && (
              <Button type="button" variant="ghost" onClick={() => confirmClose(onClose)}>
                Cancelar edição
              </Button>
            )}
            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              {saving ? 'Salvando...' : isUpdate ? 'Salvar alterações' : 'Criar local'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
