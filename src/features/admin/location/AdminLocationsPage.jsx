import { useState } from 'react';
import { useToast } from '@/components/ui/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ExternalLink, Loader2, MapPin, Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { extractUrlFromIframe } from '@/lib/utils';
import { ConfirmDeleteDialog } from '../components/ConfirmDeleteDialog';
import { useAdminLocationsVM } from './useAdminLocationsVM';

export function AdminLocationsPage() {
  const vm = useAdminLocationsVM();
  const { toast } = useToast();
  const [locationToDelete, setLocationToDelete] = useState(null);

  const handleSave = async (e) => {
    e.preventDefault();
    const wasEditing = vm.isEditing;
    const result = await vm.saveLocation();

    if (result.success) {
      toast({ title: wasEditing ? 'Local atualizado' : 'Local criado' });
    } else {
      toast({ variant: 'destructive', title: 'Erro ao salvar', description: result.error });
    }
  };

  const handleDelete = async (id) => {
    const result = await vm.deleteLocation(id);

    if (result.success) {
      toast({ title: 'Local excluído' });
    } else {
      toast({ variant: 'destructive', title: 'Erro ao excluir', description: result.error });
    }
  };

  const handleEdit = (location) => {
    vm.startEdit(location);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLocationUrlChange = (e) => {
    const value = e.target.value;
    const extracted = extractUrlFromIframe(value);
    if (extracted !== value) {
      toast({
        title: 'Link do mapa detectado',
        description: 'O link foi extraído automaticamente do código iframe.',
      });
    }
    vm.setField('locationUrl', extracted);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
            <MapPin className="h-7 w-7 text-primary" />
            Locais
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Cadastre os locais que podem ser escolhidos nos eventos.
          </p>
        </div>

        <Button variant="outline" onClick={vm.reload} disabled={vm.loading} className="gap-2 w-full sm:w-auto">
          <RefreshCw className={`h-4 w-4 ${vm.loading ? 'animate-spin' : ''}`} />
          Atualizar
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{vm.isEditing ? 'Editar local' : 'Novo local'}</CardTitle>
          <CardDescription>
            {vm.isEditing
              ? 'As alterações valem para todos os eventos que usam este local.'
              : 'Só o nome é obrigatório.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="location-name">Nome</Label>
              <Input
                id="location-name"
                placeholder="Ex: Auditório do IC"
                maxLength={255}
                value={vm.form.name}
                onChange={(e) => vm.setField('name', e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="location-address">Endereço</Label>
              <Input
                id="location-address"
                placeholder="Ex: Av. Albert Einstein, 1251 - Cidade Universitária, Campinas - SP"
                maxLength={500}
                value={vm.form.address}
                onChange={(e) => vm.setField('address', e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="location-url">Link do mapa</Label>
              <Input
                id="location-url"
                placeholder="Cole o link ou iframe do Google Maps"
                value={vm.form.locationUrl}
                onChange={handleLocationUrlChange}
              />
              <p className="text-xs text-muted-foreground">
                Para o mapa aparecer na página do evento, use o código de "Incorporar um mapa" do Google Maps.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 justify-end pt-2">
              {vm.isEditing && (
                <Button type="button" variant="ghost" onClick={vm.resetForm}>
                  Cancelar edição
                </Button>
              )}
              <Button type="submit" disabled={vm.submitting || !vm.form.name.trim()} className="gap-2">
                {vm.submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    {vm.isEditing ? 'Salvar alterações' : 'Criar local'}
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Locais cadastrados</CardTitle>
          <CardDescription>
            {vm.locations.length > 0
              ? `${vm.locations.length} local(is) cadastrado(s)`
              : 'Nenhum local cadastrado ainda'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {vm.loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : vm.error ? (
            <div className="text-sm text-destructive">{vm.error}</div>
          ) : (
            <div className="space-y-3">
              {vm.locations.map((location) => (
                <div
                  key={location.id}
                  className="rounded-lg border p-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="font-medium">{location.name}</p>
                    {location.address && (
                      <p className="text-sm text-muted-foreground">{location.address}</p>
                    )}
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

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <Button variant="outline" size="sm" onClick={() => handleEdit(location)} className="gap-1">
                      <Pencil className="h-4 w-4" />
                      Editar
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => setLocationToDelete(location)} className="gap-1">
                      <Trash2 className="h-4 w-4" />
                      Excluir
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <ConfirmDeleteDialog
        open={!!locationToDelete}
        onOpenChange={(open) => !open && setLocationToDelete(null)}
        title="Excluir local?"
        description={`"${locationToDelete?.name}" será removido permanentemente. Locais usados por eventos não podem ser excluídos.`}
        onConfirm={() => handleDelete(locationToDelete.id)}
      />
    </div>
  );
}
