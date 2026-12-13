import { useState } from 'react';
import { Image as ImageIcon, Loader2, Pencil, Trash2, Video } from 'lucide-react';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import { Separator } from '@/shared/ui/separator';
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog';
import { MarkdownContent } from '@/shared/components/editor/MarkdownContent';
import { MDXEditor } from '@/shared/components/editor/MDXEditor';
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges';
import type { GalleryItem } from '../../api/eventsApi';
import { useDeleteGalleryItem, useUpdateGalleryCaption } from '../../hooks/useEvents';
import { GalleryMedia } from '../GalleryMedia';
import { GalleryQueue } from './GalleryQueue';

interface PublishedItemProps {
  eventId: string;
  item: GalleryItem;
  onDelete: (itemId: string) => void;
}

function PublishedItem({ eventId, item, onDelete }: PublishedItemProps) {
  const updateCaption = useUpdateGalleryCaption(eventId);
  // null: só leitura; texto: editando
  const [caption, setCaption] = useState<string | null>(null);
  const isImage = item.type === 'IMAGE';

  const { confirmClose } = useUnsavedChanges(caption !== null && caption !== (item.caption ?? ''));

  const save = () =>
    caption !== null && updateCaption.mutate({ itemId: item.id, caption }, { onSuccess: () => setCaption(null) });

  return (
    <Card className="overflow-hidden">
      <div className="relative aspect-video">
        <GalleryMedia type={item.type} url={item.mediaUrl} alt="Mídia da galeria" className="h-full" />
        <Badge className="absolute top-2 left-2" variant={isImage ? 'default' : 'secondary'}>
          {isImage ? <ImageIcon className="w-3 h-3 mr-1" /> : <Video className="w-3 h-3 mr-1" />}
          {isImage ? 'Imagem' : 'Vídeo'}
        </Badge>
      </div>
      <CardContent className="p-4 space-y-3">
        {caption !== null ? (
          <>
            <MDXEditor
              editorKey={`caption-${item.id}`}
              value={caption}
              onChange={setCaption}
              placeholder="Legenda..."
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => confirmClose(() => setCaption(null))}>
                Cancelar
              </Button>
              <Button type="button" size="sm" onClick={save} disabled={updateCaption.isPending}>
                {updateCaption.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Salvar'}
              </Button>
            </div>
          </>
        ) : (
          <>
            {item.caption ? (
              <div className="line-clamp-3 text-xs text-muted-foreground">
                <MarkdownContent content={item.caption} />
              </div>
            ) : (
              <p className="text-xs text-muted-foreground italic">Sem legenda.</p>
            )}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => setCaption(item.caption ?? '')}>
                <Pencil className="w-4 h-4" /> Legenda
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => onDelete(item.id)}
                aria-label="Excluir item"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export function GalleryManager({ eventId, items }: { eventId: string; items: GalleryItem[] }) {
  const deleteItem = useDeleteGalleryItem(eventId);
  const [deleting, setDeleting] = useState<string | null>(null);

  return (
    <div className="space-y-8">
      <GalleryQueue eventId={eventId} />

      <Separator />

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight">Galeria publicada</h2>
          <Badge variant="outline">{items.length} itens</Badge>
        </div>

        {items.length === 0 ? (
          <p className="rounded-lg border border-dashed py-12 text-center text-muted-foreground bg-muted/50">
            A galeria está vazia.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <PublishedItem key={item.id} eventId={eventId} item={item} onDelete={setDeleting} />
            ))}
          </div>
        )}
      </div>

      <ConfirmDeleteDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Excluir item da galeria?"
        description="O item será removido permanentemente da galeria do evento."
        onConfirm={() => deleting && deleteItem.mutate(deleting)}
      />
    </div>
  );
}
