import { MissingRecord } from '@/shared/components/MissingRecord';
import { useRecord } from '@/shared/hooks/useRecord';
import { useEditRoute } from '@/shared/hooks/useEditRoute';
import { useState } from 'react';
import { ExternalLink, MapPin, Pencil, RefreshCw, Trash2 } from 'lucide-react';
import { IconButton } from '@/shared/ui/icon-button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog';
import { Spinner } from '@/shared/components/Spinner';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { useConfirmLeave, useDiscardChanges } from '@/shared/hooks/useUnsavedChanges';
import { cn } from '@/shared/lib/utils';
import type { Location } from '../api/locationsApi';
import { LocationForm } from '../components/admin/LocationForm';
import { useDeleteLocation, useLocations } from '../hooks/useLocations';

export function AdminLocationsPage() {
  usePageTitle('Locais');
  const { data, error, isPending, isFetching, refetch } = useLocations();
  const deleteLocation = useDeleteLocation();
  const locations = data ?? [];
  const { editing, edit: openEdit, close } = useEditRoute('/admin/locais');
  const edited = useRecord(editing, data, (item) => item.id);
  const discard = useDiscardChanges();
  const [deleting, setDeleting] = useState<Location | null>(null);

  const confirmLeave = useConfirmLeave();

  // Trocar o local em edição descarta o que está no formulário
  const edit = (location: Location) => {
    if (location.id === editing) return window.scrollTo({ top: 0, behavior: 'auto' });
    confirmLeave(() => openEdit(location.id));
  };

  const remove = () =>
    deleting &&
    deleteLocation.mutate(deleting.id, {
      onSuccess: () => {
        if (deleting.id !== editing) return;
        discard();
        close();
      },
    });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
            <MapPin className="h-7 w-7 text-primary" />
            Locais
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Cadastre os locais que podem ser escolhidos nos eventos.</p>
        </div>
        <IconButton label="Atualizar" variant="outline" onClick={() => refetch()} disabled={isFetching}>
          <RefreshCw className={cn(isFetching && 'animate-spin')} />
        </IconButton>
      </div>

      {edited.missing ? (
        <MissingRecord message="Local não encontrado" onBack={close} />
      ) : edited.loading ? (
        <Spinner />
      ) : (
        <LocationForm key={editing ?? 'new'} location={edited.record ?? null} onClose={close} />
      )}

      <Card>
        <CardHeader>
          <CardTitle>Locais cadastrados</CardTitle>
          <CardDescription>
            {locations.length > 0 ? `${locations.length} local(is) cadastrado(s)` : 'Nenhum local cadastrado ainda'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isPending ? (
            <Spinner />
          ) : error ? (
            <p role="alert" className="text-sm text-destructive">
              {error.message}
            </p>
          ) : (
            <ul className="space-y-3">
              {locations.map((location) => (
                <li
                  key={location.id}
                  className="rounded-lg border p-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="font-medium">{location.name}</p>
                    {location.address && <p className="text-sm text-muted-foreground">{location.address}</p>}
                    {location.locationUrl && (
                      <a
                        href={location.locationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-primary hover:underline inline-flex items-center gap-1"
                      >
                        Ver mapa <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                  <div className="flex items-center gap-1 self-end sm:self-auto">
                    <IconButton label="Editar" onClick={() => edit(location)}>
                      <Pencil />
                    </IconButton>
                    <IconButton
                      label="Excluir"
                      className="text-destructive hover:text-destructive"
                      onClick={() => setDeleting(location)}
                    >
                      <Trash2 />
                    </IconButton>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <ConfirmDeleteDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Excluir local?"
        description={`"${deleting?.name}" será removido permanentemente. Locais usados por eventos não podem ser excluídos.`}
        onConfirm={remove}
      />
    </div>
  );
}
