import { useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Spinner } from '@/shared/components/Spinner';
import { StoredDraftAlert } from '@/shared/components/StoredDraftAlert';
import { useAuth } from '@/shared/hooks/useAuth';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import type { Sticker } from '../api/stickersApi';
import { AdminStickerCard } from '../components/admin/AdminStickerCard';
import { CodesDialog } from '../components/admin/CodesDialog';
import { StickerForm } from '../components/admin/StickerForm';
import { useStickerCatalog } from '../hooks/useStickers';
import { stickerDraftKey } from '../schemas/stickerSchema';

export function AdminStickersPage() {
  usePageTitle('Gerenciar Figurinhas');
  const { user } = useAuth();
  const stickers = useStickerCatalog();
  // undefined: lista; null: criando; figurinha: editando
  const [editing, setEditing] = useState<Sticker | null | undefined>(undefined);
  const [codesFor, setCodesFor] = useState<Sticker | null>(null);
  const [search, setSearch] = useState('');
  const [now] = useState(Date.now);

  if (editing !== undefined)
    return <StickerForm sticker={editing ?? undefined} onClose={() => setEditing(undefined)} />;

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
        <Button onClick={() => setEditing(null)}>
          <Plus className="w-4 h-4" /> Nova Figurinha
        </Button>
      </div>

      <StoredDraftAlert
        draftKey={stickerDraftKey(user?.id)}
        message="Você tem uma figurinha não finalizada salva."
        onContinue={() => setEditing(null)}
      />

      <div className="relative max-w-md">
        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          aria-label="Buscar figurinhas"
          placeholder="Buscar..."
          className="pl-8"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch('')}
            aria-label="Limpar busca"
            className="absolute right-2 top-2.5 text-muted-foreground hover:text-foreground"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {stickers.isPending ? (
        <Spinner className="py-20" />
      ) : stickers.error && !stickers.data ? (
        <div className="space-y-3 py-12 text-center">
          <p role="alert" className="text-destructive">
            Erro ao carregar figurinhas: {stickers.error.message}
          </p>
          <Button variant="outline" onClick={() => stickers.refetch()}>
            Tentar novamente
          </Button>
        </div>
      ) : visible.length === 0 ? (
        <p className="text-center py-12 border-2 border-dashed rounded-lg text-muted-foreground">
          {all.length === 0 ? 'Nenhuma figurinha cadastrada ainda' : 'Nenhuma figurinha encontrada'}
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visible.map((sticker) => (
            <AdminStickerCard key={sticker.id} sticker={sticker} now={now} onEdit={setEditing} onCodes={setCodesFor} />
          ))}
        </div>
      )}

      {codesFor && <CodesDialog sticker={codesFor} onClose={() => setCodesFor(null)} />}
    </div>
  );
}
