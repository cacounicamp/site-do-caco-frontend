import { useState } from 'react';
import { Image as ImageIcon, Loader2, Pencil, Trash2, Video } from 'lucide-react';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { IconButton } from '@/shared/ui/icon-button';
import { Card, CardContent } from '@/shared/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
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

  const cancel = () => confirmClose(() => setCaption(null));

  const save = () =>
    caption !== null && updateCaption.mutate({ itemId: item.id, caption }, { onSuccess: () => setCaption(null) });

  return (
    <Card className="overflow-hidden">
      {caption !== null && (
        <Dialog open onOpenChange={(open) => !open && cancel()}>
          <DialogContent className="max-h-[92dvh] w-[calc(100%-1rem)] max-w-3xl grid-cols-1 gap-4 overflow-y-auto p-4 sm:p-6">
            <DialogHeader className="pr-8 text-left">
              <DialogTitle>Legenda</DialogTitle>
              <DialogDescription>Aparece junto da foto ou do vídeo na galeria do evento.</DialogDescription>
            </DialogHeader>
            <GalleryMedia
              type={item.type}
              url={item.mediaUrl}
              alt="Mídia da galeria"
              className="h-[30dvh] w-full rounded-lg bg-neutral-950 !object-contain"
            />
            <MDXEditor
              editorKey={`caption-${item.id}`}
              value={caption}
              onChange={setCaption}
              placeholder="Escreva a legenda..."
            />
            <DialogFooter className="gap-2 sm:space-x-0">
              <Button type="button" variant="outline" onClick={cancel}>
                Cancelar
              </Button>
              <Button type="button" onClick={save} disabled={updateCaption.isPending}>
                {updateCaption.isPending && <Loader2 className="animate-spin" />}
                Salvar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
      <div className="relative aspect-video">
        <GalleryMedia type={item.type} url={item.mediaUrl} alt="Mídia da galeria" className="h-full !object-contain" />
        <Badge className="absolute top-2 left-2" variant={isImage ? 'default' : 'secondary'}>
          {isImage ? <ImageIcon className="w-3 h-3 mr-1" /> : <Video className="w-3 h-3 mr-1" />}
          {isImage ? 'Imagem' : 'Vídeo'}
        </Badge>
      </div>
      <CardContent className="p-4 space-y-3">
        {item.caption ? (
          <div className="line-clamp-4 text-sm [&_p:last-child]:mb-0">
            <MarkdownContent content={item.caption} />
          </div>
        ) : (
          <p className="text-sm italic text-muted-foreground">Sem legenda.</p>
        )}
        <div className="flex gap-2">
          <Button type="button" variant="outline" className="flex-1" onClick={() => setCaption(item.caption ?? '')}>
            <Pencil /> {item.caption ? 'Editar legenda' : 'Escrever legenda'}
          </Button>
          <IconButton
            label="Excluir item"
            className="text-destructive hover:text-destructive"
            onClick={() => onDelete(item.id)}
          >
            <Trash2 />
          </IconButton>
        </div>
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
