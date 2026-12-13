import { useState, type ComponentProps } from 'react';
import { ChevronLeft, ChevronRight, Edit, FileText, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog';
import { Spinner } from '@/shared/components/Spinner';
import type { NewsScope, NewsSummary } from '../api/newsApi';
import { useDeleteNews, useManagedNews, useNewsToEdit, useSaveNews } from '../hooks/useNews';
import { NewsCard } from './NewsCard';
import { NewsForm } from './NewsForm';

interface EditNewsProps extends Omit<ComponentProps<typeof NewsForm>, 'news'> {
  scope: NewsScope;
  article: NewsSummary;
}

function EditNews({ scope, article, onSave, onClose, saving }: EditNewsProps) {
  const { data, isPending, error } = useNewsToEdit(scope, article.slug);

  if (isPending) return <Spinner />;

  if (error && !data) {
    return (
      <div className="p-8 text-center space-y-4">
        <p className="text-muted-foreground">Não foi possível carregar a notícia para edição.</p>
        <Button variant="outline" onClick={onClose}>
          Voltar
        </Button>
      </div>
    );
  }

  return <NewsForm news={data} onSave={onSave} onClose={onClose} saving={saving} />;
}

interface NewsManagementProps {
  scope: NewsScope;
  title: string;
  emptyMessage: string;
}

/** Listagem, criação, edição e exclusão de notícias (admin e editor). */
export function NewsManagement({ scope, title, emptyMessage }: NewsManagementProps) {
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<NewsSummary | 'new' | null>(null);
  const [toDelete, setToDelete] = useState<NewsSummary | null>(null);

  const { data, isPending, isPlaceholderData, error } = useManagedNews(scope, page);
  const save = useSaveNews(scope);
  const remove = useDeleteNews(scope);

  const news = data?.content ?? [];
  const totalPages = data?.totalPages ?? 0;
  const totalElements = data?.totalElements ?? 0;
  const term = search.toLowerCase();
  const filtered = news.filter(
    (article) => article.title?.toLowerCase().includes(term) || article.slug?.toLowerCase().includes(term),
  );

  const openForm = (target: NewsSummary | 'new') => {
    setEditing(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const closeForm = () => setEditing(null);

  const confirmDelete = () => {
    if (!toDelete) return;
    const wasLastOfPage = news.length === 1 && page > 0;
    remove.mutate(toDelete.id, { onSuccess: () => wasLastOfPage && setPage(page - 1) });
    setToDelete(null);
  };

  if (editing === 'new') {
    return (
      <NewsForm
        onSave={(formData) => save.mutateAsync({ data: formData })}
        onClose={closeForm}
        saving={save.isPending}
      />
    );
  }

  if (editing) {
    return (
      <EditNews
        scope={scope}
        article={editing}
        onSave={(formData) => save.mutateAsync({ id: editing.id, data: formData })}
        onClose={closeForm}
        saving={save.isPending}
      />
    );
  }

  if (isPending) return <Spinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <FileText className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold">{title}</h1>
            <p className="text-sm text-muted-foreground">
              Total: {totalElements} notícia{totalElements !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <Button onClick={() => openForm('new')} size="lg">
          <Plus className="mr-2 h-4 w-4" />
          Nova Notícia
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pesquisar</CardTitle>
        </CardHeader>
        <CardContent>
          <Input
            aria-label="Buscar por título ou slug"
            placeholder="Buscar por título ou slug..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-md"
          />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 sm:p-6">
          {filtered.length === 0 ? (
            <p className="p-8 text-center text-muted-foreground">
              {error ? error.message : search ? 'Nenhuma notícia encontrada' : emptyMessage}
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filtered.map((article) => (
                <NewsCard
                  key={article.id}
                  article={article}
                  actions={
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => openForm(article)}
                        disabled={remove.isPending}
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Editar
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        className="flex-1"
                        onClick={() => setToDelete(article)}
                        disabled={remove.isPending}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Excluir
                      </Button>
                    </>
                  }
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            Página {page + 1} de {totalPages}
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(page - 1)}
              disabled={page === 0 || isPlaceholderData}
            >
              <ChevronLeft className="h-4 w-4" />
              Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(page + 1)}
              disabled={page >= totalPages - 1 || isPlaceholderData}
            >
              Próxima
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      <ConfirmDeleteDialog
        open={Boolean(toDelete)}
        onOpenChange={(open) => !open && setToDelete(null)}
        onConfirm={confirmDelete}
        title="Deletar notícia"
        description={`Tem certeza que deseja deletar a notícia "${toDelete?.title}"? Esta ação não pode ser desfeita.`}
        confirmText="Deletar"
      />
    </div>
  );
}
