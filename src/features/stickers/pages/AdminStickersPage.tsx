import { useMatch } from 'react-router-dom';
import { MissingRecord } from '@/shared/components/MissingRecord';
import { useCloseIfMissing } from '@/shared/hooks/useCloseIfMissing';
import { useRecord } from '@/shared/hooks/useRecord';
import { useEditRoute, useFormNavigation } from '@/shared/hooks/useEditRoute';
import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { SearchInput } from '@/shared/ui/search-input';
import { Spinner } from '@/shared/components/Spinner';
import { StoredDraftAlert } from '@/shared/components/form/StoredDraftAlert';
import { useAuth } from '@/shared/hooks/useAuth';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { AdminStickerCard } from '../components/admin/AdminStickerCard';
import { CodesDialog } from '../components/admin/CodesDialog';
import { StickerForm } from '../components/admin/StickerForm';
import { useStickerCatalog } from '../hooks/useStickers';
import { stickerDraftKey } from '../schemas/stickerSchema';
import { LoadError } from '@/shared/components/LoadError';

export function AdminStickersPage() {
  usePageTitle('Gerenciar Figurinhas');
  const { user } = useAuth();
  const stickers = useStickerCatalog();
  const { editing, create, edit, close } = useEditRoute('/admin/figurinhas');
  const codesRoute = useMatch('/admin/figurinhas/:id/codigos');
  const codesNavigation = useFormNavigation('/admin/figurinhas', { overlay: true });
  const edited = useRecord(editing, stickers.data, (sticker) => sticker.id);
  const codes = useRecord(codesRoute?.params.id, stickers.data, (sticker) => sticker.id);
  useCloseIfMissing(codes.missing, codesNavigation.close, 'Figurinha não encontrada');
  const [search, setSearch] = useState('');
  const [now] = useState(Date.now);

  if (editing === null) return <StickerForm onClose={close} />;
  if (edited.record) return <StickerForm key={editing} sticker={edited.record} onClose={close} />;
  if (edited.missing) return <MissingRecord message="Figurinha não encontrada" onBack={close} />;

  const term = search.toLowerCase();
  const all = stickers.data ?? [];
  const visible = all.filter((sticker) =>
    [sticker.name, sticker.description].some((text) => text?.toLowerCase().includes(term)),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gerenciar Figurinhas</h1>
          {stickers.data && <p className="text-muted-foreground mt-1">{all.length} figurinha(s) cadastrada(s)</p>}
        </div>
        <Button onClick={() => create()}>
          <Plus className="w-4 h-4" /> Nova Figurinha
        </Button>
      </div>

      <StoredDraftAlert
        draftKey={stickerDraftKey(user?.id)}
        message="Você tem uma figurinha não finalizada salva."
        onContinue={() => create()}
      />

      <SearchInput aria-label="Buscar figurinhas" value={search} onChange={setSearch} className="max-w-md" />

      {stickers.isPending ? (
        <Spinner className="py-20" />
      ) : stickers.error && !stickers.data ? (
        <LoadError message={`Erro ao carregar figurinhas: ${stickers.error.message}`} onRetry={stickers.refetch} />
      ) : visible.length === 0 ? (
        <p className="text-center py-12 border-2 border-dashed rounded-lg text-muted-foreground">
          {all.length === 0 ? 'Nenhuma figurinha cadastrada ainda' : 'Nenhuma figurinha encontrada'}
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visible.map((sticker) => (
            <AdminStickerCard
              key={sticker.id}
              sticker={sticker}
              now={now}
              onEdit={(item) => edit(item.id)}
              onCodes={(item) => codesNavigation.open(`/admin/figurinhas/${item.id}/codigos`)}
            />
          ))}
        </div>
      )}

      {codes.record && <CodesDialog key={codes.record.id} sticker={codes.record} onClose={codesNavigation.close} />}
    </div>
  );
}
