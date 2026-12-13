import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Link as LinkIcon,
  Loader2,
  Plus,
  Save,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { Label } from '@/shared/ui/label';
import { Textarea } from '@/shared/ui/textarea';
import { useToast } from '@/shared/ui/use-toast';
import { MDXEditor } from '@/shared/components/editor/MDXEditor';
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges';
import { cn } from '@/shared/lib/utils';
import type { GalleryItem } from '../../api/eventsApi';
import { useAddGalleryItems } from '../../hooks/useEvents';
import { detectMediaType, parseMediaUrls } from '../../utils/media';
import { GalleryMedia } from '../GalleryMedia';

interface Entry {
  id: string;
  /** Só nas imagens escolhidas do computador; `url` é então a prévia. */
  file: File | null;
  url: string;
  type: GalleryItem['type'];
  caption: string;
}

const newEntry = (fields: Pick<Entry, 'url' | 'type'> & Partial<Entry>): Entry => ({
  id: crypto.randomUUID(),
  file: null,
  caption: '',
  ...fields,
});

const release = (entry: Entry) => {
  if (entry.file) URL.revokeObjectURL(entry.url);
};

function toFormData(entry: Entry) {
  const data = new FormData();
  data.append('type', entry.type);
  if (entry.file) data.append('image', entry.file);
  else data.append('mediaUrl', entry.url);
  if (entry.caption.trim()) data.append('caption', entry.caption);
  return data;
}

function UrlDialog({ onAdd, onClose }: { onAdd: (urls: string[]) => void; onClose: () => void }) {
  const [text, setText] = useState('');
  const { urls, invalid } = parseMediaUrls(text);
  const { confirmClose } = useUnsavedChanges(text.trim() !== '');
  const close = () => confirmClose(onClose);

  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Adicionar links externos</DialogTitle>
          <DialogDescription>Cole links de imagens ou vídeos (YouTube, Vimeo etc.), um por linha.</DialogDescription>
        </DialogHeader>
        <Textarea
          aria-label="Links"
          placeholder={'https://imagem.com/foto1.jpg\nhttps://youtube.com/watch?v=...'}
          className="min-h-[150px] font-mono text-sm"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        {invalid.length > 0 && (
          <p role="alert" className="text-sm text-destructive">
            {invalid.length} linha(s) não são links http(s) e serão ignoradas.
          </p>
        )}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={close}>
            Cancelar
          </Button>
          <Button type="button" onClick={() => onAdd(urls)} disabled={urls.length === 0}>
            Adicionar à fila
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Fila de mídias a enviar: cada uma pode ganhar legenda antes de ir para o servidor. */
export function GalleryQueue({ eventId }: { eventId: string }) {
  const { toast } = useToast();
  const addItems = useAddGalleryItems(eventId);
  const [queue, setQueue] = useState<Entry[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [urlDialogOpen, setUrlDialogOpen] = useState(false);
  const [done, setDone] = useState(0);
  const fileInput = useRef<HTMLInputElement>(null);
  useUnsavedChanges(queue.length > 0);

  // Libera as prévias de arquivos que ainda estiverem na fila ao sair da tela
  const queueRef = useRef(queue);
  useEffect(() => {
    queueRef.current = queue;
  }, [queue]);
  useEffect(() => () => queueRef.current.forEach(release), []);

  const index = Math.max(
    0,
    queue.findIndex((entry) => entry.id === selectedId),
  );
  const selected = queue[index];

  const add = (entries: Entry[]) => setQueue((current) => [...current, ...entries]);

  const update = (id: string, changes: Partial<Entry>) =>
    setQueue((current) => current.map((entry) => (entry.id === id ? { ...entry, ...changes } : entry)));

  const remove = (id: string) => {
    queue.filter((entry) => entry.id === id).forEach(release);
    setQueue((current) => current.filter((entry) => entry.id !== id));
  };

  const clearAll = () => {
    queue.forEach(release);
    setQueue([]);
  };

  const selectFiles = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    const images = files.filter((file) => file.type.startsWith('image/'));
    if (images.length < files.length) {
      toast({
        title: 'Arquivos ignorados',
        description: 'Só imagens podem ser enviadas como arquivo.',
        variant: 'destructive',
      });
    }
    add(images.map((file) => newEntry({ file, url: URL.createObjectURL(file), type: 'IMAGE' })));
    e.target.value = '';
  };

  const addUrls = (urls: string[]) => {
    add(urls.map((url) => newEntry({ url, type: detectMediaType(url) })));
    setUrlDialogOpen(false);
  };

  const send = async () => {
    const sent = queue;
    setDone(0);
    const failed = await addItems.mutateAsync({
      entries: sent.map((entry) => ({ id: entry.id, data: toFormData(entry) })),
      onProgress: setDone,
    });
    sent.filter((entry) => !failed.includes(entry.id)).forEach(release);
    setQueue((current) => current.filter((entry) => failed.includes(entry.id)));
    toast(
      failed.length === 0
        ? { title: `${sent.length} item(ns) adicionados à galeria` }
        : {
            title: 'Envio parcial',
            description: `${failed.length} item(ns) falharam e continuam na fila.`,
            variant: 'destructive',
          },
    );
  };

  const sending = addItems.isPending;

  return (
    <Card className={cn('border-dashed border-2 overflow-hidden', queue.length > 0 && 'border-primary/50')}>
      <CardHeader className="bg-muted/10 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Plus className="w-5 h-5 text-primary" /> Adicionar à Galeria
          </CardTitle>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setUrlDialogOpen(true)} disabled={sending}>
              <LinkIcon className="w-4 h-4" /> Adicionar URLs
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => fileInput.current?.click()}
              disabled={sending}
            >
              <Upload className="w-4 h-4" /> Upload de imagens
            </Button>
            <input ref={fileInput} type="file" accept="image/*" multiple className="hidden" onChange={selectFiles} />
          </div>
        </div>
        <CardDescription>
          Envie imagens ou adicione vídeos por URL. Os itens ficam na fila para edição antes de serem salvos.
        </CardDescription>
      </CardHeader>

      {selected && (
        <CardContent className="grid grid-cols-1 lg:grid-cols-3 p-0 border-t">
          <div className="lg:border-r bg-muted/10 flex flex-col">
            <div className="p-3 border-b flex justify-between items-center">
              <span className="text-xs font-semibold text-muted-foreground uppercase">
                Fila de envio ({queue.length})
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-6 text-xs text-destructive"
                onClick={clearAll}
                disabled={sending}
              >
                Limpar tudo
              </Button>
            </div>
            <ul className="flex-1 overflow-y-auto max-h-[500px] p-2 space-y-2">
              {queue.map((entry, position) => (
                <li
                  key={entry.id}
                  className={cn(
                    'flex items-center gap-2 p-2 rounded-lg border',
                    position === index ? 'bg-background border-primary' : 'border-transparent',
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(entry.id)}
                    className="flex flex-1 min-w-0 items-center gap-3 text-left"
                  >
                    <span className="h-16 w-16 shrink-0 rounded overflow-hidden bg-muted border flex items-center justify-center">
                      {entry.type === 'IMAGE' ? (
                        <img src={entry.url} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <Video className="w-6 h-6 text-muted-foreground" />
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-medium truncate">{entry.file?.name ?? entry.url}</span>
                      <span className="block text-xs text-muted-foreground truncate">
                        {entry.caption || 'Sem legenda'}
                      </span>
                    </span>
                  </button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 shrink-0"
                    onClick={() => remove(entry.id)}
                    disabled={sending}
                    aria-label="Tirar da fila"
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </li>
              ))}
            </ul>
            <div className="p-3 border-t">
              <Button type="button" className="w-full" onClick={send} disabled={sending}>
                {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {sending ? `Enviando ${done}/${queue.length}...` : `Enviar ${queue.length} item(ns)`}
              </Button>
            </div>
          </div>

          <div className="lg:col-span-2 p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Editando mídia {index + 1}</h3>
              <div className="flex gap-2">
                {!selected.file && (
                  <div className="flex bg-muted rounded-md p-1">
                    {(
                      [
                        ['IMAGE', 'Imagem'],
                        ['VIDEO', 'Vídeo'],
                      ] as const
                    ).map(([type, label]) => (
                      <Button
                        key={type}
                        type="button"
                        variant={selected.type === type ? 'secondary' : 'ghost'}
                        size="sm"
                        className="h-7 text-xs"
                        onClick={() => update(selected.id, { type })}
                      >
                        {label}
                      </Button>
                    ))}
                  </div>
                )}
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => remove(selected.id)}
                  disabled={sending}
                  aria-label="Remover mídia"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <GalleryMedia type={selected.type} url={selected.url} alt="Prévia" className="aspect-video rounded-md" />

            <div className="space-y-2">
              <Label>Legenda (Markdown)</Label>
              <MDXEditor
                key={selected.id}
                editorKey={selected.id}
                value={selected.caption}
                onChange={(caption) => update(selected.id, { caption })}
                placeholder="Digite uma legenda para esta mídia..."
              />
            </div>

            <div className="flex items-center justify-between pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => setSelectedId(queue[index - 1].id)}
                disabled={index === 0}
              >
                <ChevronLeft className="w-4 h-4" /> Anterior
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setSelectedId(queue[index + 1].id)}
                disabled={index >= queue.length - 1}
              >
                Próxima <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      )}

      {urlDialogOpen && <UrlDialog onAdd={addUrls} onClose={() => setUrlDialogOpen(false)} />}
    </Card>
  );
}
