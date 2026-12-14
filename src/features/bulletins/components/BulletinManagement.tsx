import { MissingRecord } from '@/shared/components/MissingRecord';
import { useEditRoute } from '@/shared/hooks/useEditRoute';
import { useState, type ComponentProps } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { IconButton } from '@/shared/ui/icon-button';
import { SearchInput } from '@/shared/ui/search-input';
import { AdminList, AdminRow } from '@/shared/components/AdminList';
import { InfiniteSentinel } from '@/shared/components/InfiniteSentinel';
import { formatDate } from '@/shared/utils/dates';
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog';
import { Spinner } from '@/shared/components/Spinner';
import type { BulletinScope, BulletinSummary } from '../api/bulletinsApi';
import { useDeleteBulletin, useManagedBulletins, useBulletinToEdit, useSaveBulletin } from '../hooks/useBulletins';
import { BulletinForm } from './BulletinForm';

interface EditBulletinProps extends Omit<ComponentProps<typeof BulletinForm>, 'bulletin' | 'onSave'> {
  scope: BulletinScope;
  slug: string;
  onSave: (id: string, data: FormData) => Promise<unknown>;
}

function EditBulletin({ scope, slug, onSave, onClose, saving }: EditBulletinProps) {
  const { data, isPending, error } = useBulletinToEdit(scope, slug);

  if (isPending) return <Spinner />;
  if (error && !data)
    return <MissingRecord message="Não foi possível carregar o informe para edição." onBack={onClose} />;

  return (
    <BulletinForm bulletin={data} onSave={(formData) => onSave(data.id, formData)} onClose={onClose} saving={saving} />
  );
}

interface BulletinManagementProps {
  scope: BulletinScope;
  title: string;
  emptyMessage: string;
}

/** Listagem, criação, edição e exclusão de informes (admin e editor). */
export function BulletinManagement({ scope, title, emptyMessage }: BulletinManagementProps) {
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  // No informe, o que vai no endereço é o slug
  const { editing, create, edit, close } = useEditRoute(`/${scope === 'admin' ? 'admin/informes' : 'editor'}`);
  const [toDelete, setToDelete] = useState<BulletinSummary | null>(null);

  const list = useManagedBulletins(scope, page);
  const save = useSaveBulletin(scope);
  const remove = useDeleteBulletin(scope);

  const { items: bulletins, totalPages, total: totalElements, isPlaceholderData, error } = list;
  const term = search.toLowerCase();
  const filtered = bulletins.filter(
    (article) => article.title?.toLowerCase().includes(term) || article.slug?.toLowerCase().includes(term),
  );

  const confirmDelete = () => {
    if (!toDelete) return;
    const wasLastOfPage = !list.scrolling && bulletins.length === 1 && page > 0;
    remove.mutate(toDelete.id, { onSuccess: () => wasLastOfPage && setPage(page - 1) });
    setToDelete(null);
  };

  if (editing === null) {
    return (
      <BulletinForm
        onSave={(formData) => save.mutateAsync({ data: formData })}
        onClose={close}
        saving={save.isPending}
      />
    );
  }

  if (editing) {
    return (
      <EditBulletin
        key={editing}
        scope={scope}
        slug={editing}
        onSave={(id, formData) => save.mutateAsync({ id, data: formData })}
        onClose={close}
        saving={save.isPending}
      />
    );
  }

  if (list.isPending) return <Spinner />;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">{title}</h1>
        <Button onClick={() => create()}>
          <Plus />
          Novo informe
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <SearchInput
          aria-label="Buscar por título ou endereço"
          placeholder="Buscar..."
          value={search}
          onChange={setSearch}
          className="w-full max-w-md"
        />
        <p className="text-sm text-muted-foreground">
          {totalElements} informe{totalElements !== 1 ? 's' : ''}
        </p>
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">
          {error ? error.message : search ? 'Nenhum informe encontrado' : emptyMessage}
        </p>
      ) : (
        <AdminList>
          {filtered.map((article) => (
            <AdminRow
              key={article.id}
              title={article.title}
              onEdit={() => edit(article.slug)}
              meta={formatDate(article.publishDate)}
              actions={
                <>
                  <IconButton label="Ver no site" asChild>
                    <a href={`/informes/${article.slug}`} target="_blank" rel="noreferrer">
                      <ExternalLink />
                    </a>
                  </IconButton>
                  <IconButton label="Editar" onClick={() => edit(article.slug)} disabled={remove.isPending}>
                    <Pencil />
                  </IconButton>
                  <IconButton
                    label="Excluir"
                    className="text-destructive hover:text-destructive"
                    onClick={() => setToDelete(article)}
                    disabled={remove.isPending}
                  >
                    <Trash2 />
                  </IconButton>
                </>
              }
            />
          ))}
        </AdminList>
      )}

      {/* A busca só olha o que já veio: rolando atrás dela, baixaríamos a lista inteira */}
      {list.scrolling && !search && <InfiniteSentinel {...list.more} />}

      {!list.scrolling && totalPages > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            Página {page + 1} de {totalPages}
          </span>
          <div className="flex gap-2">
            <IconButton
              label="Página anterior"
              variant="outline"
              onClick={() => setPage(page - 1)}
              disabled={page === 0 || isPlaceholderData}
            >
              <ChevronLeft />
            </IconButton>
            <IconButton
              label="Próxima página"
              variant="outline"
              onClick={() => setPage(page + 1)}
              disabled={page >= totalPages - 1 || isPlaceholderData}
            >
              <ChevronRight />
            </IconButton>
          </div>
        </div>
      )}

      <ConfirmDeleteDialog
        open={Boolean(toDelete)}
        onOpenChange={(open) => !open && setToDelete(null)}
        onConfirm={confirmDelete}
        title="Excluir informe?"
        description={`Excluir "${toDelete?.title}"? Essa ação não pode ser desfeita.`}
        confirmText="Excluir informe"
      />
    </div>
  );
}
