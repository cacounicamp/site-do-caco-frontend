import { useEffect, useState, useSyncExternalStore } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { AlertCircle, ImagePlus, Loader2, MessageSquareText, Plus, Send, Trash2, VideoOff } from 'lucide-react';
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { FileButton, FileDropzone } from '@/shared/ui/file-picker';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { Switch } from '@/shared/ui/switch';
import { LineTabsList, LineTabsTrigger, Tabs, TabsContent } from '@/shared/ui/tabs';
import { Textarea } from '@/shared/ui/textarea';
import { useToast } from '@/shared/ui/use-toast';
import { cn } from '@/shared/lib/utils';
import { galleryApi } from '../../api/galleryApi';
import type { ContributionStore, DraftFile } from '../../utils/contributionDraft';
import { ACCEPT, PHOTO_TYPES, VIDEO_TYPES, fileProblem, isVideoLink } from '../../utils/submission';
import { MediaThumb } from '../MediaThumb';

interface ContributeDialogProps {
  eventId: string;
  store: ContributionStore;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const CAPTION_LIMIT = 500;

/** Um endereço temporário para mostrar o arquivo, liberado quando deixa de ser usado. */
function usePreviewUrl(file: File) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const created = URL.createObjectURL(file);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- o endereço só existe enquanto o efeito vale
    setUrl(created);
    return () => URL.revokeObjectURL(created);
  }, [file]);
  return url;
}

const isVideo = (file: File) => VIDEO_TYPES.includes(file.type);

/** O arquivo escolhido, grande e inteiro, para a pessoa conferir que é esse mesmo. */
function Preview({ file }: { file: File }) {
  const url = usePreviewUrl(file);
  const [failed, setFailed] = useState(false);

  return (
    <div className="flex h-[42dvh] min-h-52 items-center justify-center overflow-hidden rounded-xl bg-neutral-950 lg:h-[46dvh]">
      {!url ? null : failed ? (
        <p className="flex flex-col items-center gap-2 p-6 text-center text-sm text-white/70">
          <VideoOff className="h-8 w-8" aria-hidden />
          Este navegador não consegue mostrar uma prévia deste arquivo.
        </p>
      ) : isVideo(file) ? (
        <video
          src={url}
          controls
          playsInline
          preload="metadata"
          className="h-full w-full object-contain"
          onError={() => setFailed(true)}
        />
      ) : (
        <img src={url} alt={file.name} className="h-full w-full object-contain" onError={() => setFailed(true)} />
      )}
    </div>
  );
}

interface TileProps {
  item: DraftFile;
  selected: boolean;
  onSelect: () => void;
}

function Tile({ item, selected, onSelect }: TileProps) {
  const url = usePreviewUrl(item.file);
  return (
    <li className="relative shrink-0">
      <button
        type="button"
        aria-pressed={selected}
        aria-label={`Selecionar ${item.file.name}`}
        onClick={onSelect}
        className={cn(
          'block overflow-hidden rounded-xl border-2',
          selected ? 'border-primary' : 'border-transparent',
          item.error && 'border-destructive',
        )}
      >
        <MediaThumb
          key={url}
          type={isVideo(item.file) ? 'VIDEO' : 'IMAGE'}
          url={url}
          videoFile
          fit="contain"
          className="h-[4.5rem] w-[4.5rem]"
        />
      </button>
      {(item.caption.trim() || item.error) && (
        <span
          aria-hidden
          className={cn(
            'pointer-events-none absolute bottom-1 left-1 flex h-6 w-6 items-center justify-center rounded-full text-white',
            item.error ? 'bg-destructive' : 'bg-black/65',
          )}
        >
          {item.error ? <AlertCircle className="h-4 w-4" /> : <MessageSquareText className="h-3.5 w-3.5" />}
        </span>
      )}
      {item.progress !== null && (
        <span
          role="progressbar"
          aria-label={`Enviando ${item.file.name}`}
          aria-valuenow={item.progress}
          className="pointer-events-none absolute inset-0.5 flex items-center justify-center rounded-[10px] bg-black/55 text-sm font-bold text-white"
        >
          {item.progress}%
        </span>
      )}
    </li>
  );
}

/**
 * Envio de fotos, vídeos ou um link para a galeria de um evento. O que está sendo preparado
 * fica no `store`, então fechar a janela não perde nada.
 */
export function ContributeDialog({ eventId, store, open, onOpenChange }: ContributeDialogProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { files, link, linkCaption, sending } = useSyncExternalStore(store.subscribe, store.get);
  const [mode, setMode] = useState('files');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [anonymous, setAnonymous] = useState(false);
  const [consent, setConsent] = useState(false);
  const [discarding, setDiscarding] = useState(false);

  const add = (chosen: File[]) => {
    const added = chosen.map((file) => ({
      id: crypto.randomUUID(),
      file,
      caption: '',
      progress: null,
      error: fileProblem(file),
    }));
    store.set((current) => ({ ...current, files: [...current.files, ...added] }));
    setSelectedId(added[0].id);
  };

  const update = (id: string, changes: Partial<DraftFile>) =>
    store.set((current) => ({
      ...current,
      files: current.files.map((item) => (item.id === id ? { ...item, ...changes } : item)),
    }));

  const remove = (id: string) =>
    store.set((current) => ({ ...current, files: current.files.filter((other) => other.id !== id) }));

  const setSending = (value: boolean) => store.set((current) => ({ ...current, sending: value }));

  const finish = (count: number) => {
    toast({
      title: count === 1 ? 'Enviado para análise' : `${count} envios para análise`,
      description: 'Aparece na galeria depois que a administração aprovar.',
    });
    onOpenChange(false);
  };

  const sendFiles = async () => {
    setSending(true);
    let sent = 0;
    let failed = 0;
    // Um por vez: no 4G, vários ao mesmo tempo disputam a conexão, e um erro não derruba os outros
    for (const item of files) {
      if (fileProblem(item.file)) {
        failed++;
        continue;
      }
      setSelectedId(item.id);
      update(item.id, { progress: 0, error: null });
      const options = { caption: item.caption, anonymous };
      const onProgress = (progress: number) => update(item.id, { progress });
      try {
        if (PHOTO_TYPES.includes(item.file.type)) {
          await galleryApi.submitPhoto(eventId, item.file, options, onProgress);
        } else {
          await galleryApi.submitVideo(eventId, item.file, options, onProgress);
        }
        sent++;
        remove(item.id);
      } catch (error) {
        failed++;
        update(item.id, { progress: null, error: error instanceof Error ? error.message : 'Não deu para enviar.' });
      }
    }
    await queryClient.invalidateQueries({ queryKey: ['gallery'] });
    setSending(false);
    if (failed === 0) finish(sent);
    else if (sent > 0)
      toast({ title: `${sent} de ${sent + failed} enviados`, description: 'Confira os que faltaram.' });
  };

  const sendLink = async () => {
    if (!isVideoLink(link)) {
      setLinkError('Cole o link de um vídeo do YouTube ou do Vimeo, começando com https://');
      return;
    }
    setSending(true);
    setLinkError(null);
    try {
      await galleryApi.submitLink(eventId, link.trim(), { caption: linkCaption, anonymous });
      store.set((current) => ({ ...current, link: '', linkCaption: '' }));
      await queryClient.invalidateQueries({ queryKey: ['gallery'] });
      finish(1);
    } catch (error) {
      setLinkError(error instanceof Error ? error.message : 'Não deu para enviar.');
    } finally {
      setSending(false);
    }
  };

  const found = files.findIndex((item) => item.id === selectedId);
  const selected = files[Math.max(found, 0)];
  const ready = mode === 'files' ? files.some((item) => !fileProblem(item.file)) : link.trim() !== '';

  return (
    // Fechar no meio do envio deixaria a pessoa sem saber o que foi
    <Dialog open={open} onOpenChange={(next) => !sending && onOpenChange(next)}>
      <DialogContent
        className={cn(
          'flex h-[100dvh] w-full flex-col gap-0 p-0 sm:h-auto sm:max-h-[94dvh] sm:w-[calc(100%-2rem)]',
          mode === 'files' && selected ? 'max-w-2xl lg:max-w-6xl' : 'max-w-2xl',
        )}
      >
        <DialogHeader className="shrink-0 space-y-1 px-4 pb-2 pr-12 pt-4 text-left sm:px-5 sm:pt-5">
          <DialogTitle>Enviar para a galeria</DialogTitle>
          <DialogDescription>Tudo passa pela administração antes de aparecer no site.</DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-5 sm:px-5">
          <Tabs value={mode} onValueChange={(value) => !sending && setMode(value)}>
            <LineTabsList>
              <LineTabsTrigger value="files">Fotos e vídeos</LineTabsTrigger>
              <LineTabsTrigger value="link">Link de vídeo</LineTabsTrigger>
            </LineTabsList>

            <TabsContent value="files" className="pt-3">
              {selected ? (
                <div className="space-y-4 lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start lg:gap-5 lg:space-y-0">
                  <div className="min-w-0 space-y-3">
                    <Preview key={selected.id} file={selected.file} />
                    <p className="text-sm font-semibold" aria-live="polite">
                      {files.length === 1 ? '1 arquivo selecionado' : `${files.length} arquivos selecionados`}
                    </p>
                    <ul className="-mt-1 flex gap-2 overflow-x-auto pb-1">
                      {files.map((item) => (
                        <Tile
                          key={item.id}
                          item={item}
                          selected={item.id === selected.id}
                          onSelect={() => setSelectedId(item.id)}
                        />
                      ))}
                      <li className="shrink-0">
                        <FileButton
                          variant="outline"
                          accept={ACCEPT}
                          multiple
                          onFiles={add}
                          disabled={sending}
                          aria-label="Escolher mais arquivos"
                          className="h-[4.75rem] w-[4.75rem] rounded-xl border-2 border-dashed [&_svg]:size-7"
                        >
                          <Plus />
                        </FileButton>
                      </li>
                    </ul>
                  </div>

                  <div className="min-w-0 space-y-3">
                    <div className="flex items-center gap-2">
                      <p className="min-w-0 flex-1 truncate text-sm text-muted-foreground">{selected.file.name}</p>
                      {!sending && (
                        <Button variant="outline" size="sm" className="shrink-0" onClick={() => remove(selected.id)}>
                          <Trash2 /> Tirar
                        </Button>
                      )}
                    </div>
                    {selected.error && (
                      <p role="alert" className="text-sm text-destructive">
                        {selected.error}
                      </p>
                    )}
                    {!fileProblem(selected.file) && (
                      <div className="space-y-2">
                        <Label htmlFor="gallery-caption" className="flex items-baseline justify-between gap-3">
                          Legenda
                          <span className="text-xs font-normal text-muted-foreground">
                            {selected.caption.length}/{CAPTION_LIMIT}
                          </span>
                        </Label>
                        <Textarea
                          id="gallery-caption"
                          placeholder="Conte o que está acontecendo aqui (opcional)"
                          value={selected.caption}
                          maxLength={CAPTION_LIMIT}
                          disabled={sending}
                          onChange={(e) => update(selected.id, { caption: e.target.value })}
                          className="min-h-28 text-base lg:min-h-48"
                        />
                      </div>
                    )}
                    {!sending && files.length > 1 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setDiscarding(true)}
                      >
                        Descartar todos
                      </Button>
                    )}
                  </div>
                </div>
              ) : (
                <FileDropzone accept={ACCEPT} multiple onFiles={add} className="min-h-44 gap-3 rounded-xl p-6">
                  <ImagePlus className="h-10 w-10 text-primary" aria-hidden />
                  <span className="font-semibold">Escolher fotos ou vídeos</span>
                  <span className="text-xs text-muted-foreground">
                    JPEG, PNG, MP4, MOV ou WebM. Vídeos de até 3 minutos e 300 MB.
                  </span>
                </FileDropzone>
              )}
            </TabsContent>

            <TabsContent value="link" className="space-y-4 pt-3">
              <div className="space-y-2">
                <Label htmlFor="gallery-link">Link do YouTube ou do Vimeo</Label>
                <Input
                  id="gallery-link"
                  type="url"
                  placeholder="https://youtu.be/..."
                  value={link}
                  disabled={sending}
                  onChange={(e) => {
                    const value = e.target.value;
                    store.set((current) => ({ ...current, link: value }));
                  }}
                />
              </div>
              {isVideoLink(link) && (
                <MediaThumb key={link} type="VIDEO" url={link} fit="natural" className="rounded-xl" />
              )}
              <div className="space-y-2">
                <Label htmlFor="gallery-link-caption" className="flex items-baseline justify-between">
                  Legenda
                  <span className="text-xs font-normal text-muted-foreground">
                    {linkCaption.length}/{CAPTION_LIMIT}
                  </span>
                </Label>
                <Textarea
                  id="gallery-link-caption"
                  placeholder="Conte o que está acontecendo no vídeo (opcional)"
                  value={linkCaption}
                  maxLength={CAPTION_LIMIT}
                  disabled={sending}
                  onChange={(e) => {
                    const value = e.target.value;
                    store.set((current) => ({ ...current, linkCaption: value }));
                  }}
                  className="min-h-28 text-base"
                />
              </div>
              {linkError && (
                <p role="alert" className="text-sm text-destructive">
                  {linkError}
                </p>
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* Fora da área que rola: o que trava o botão precisa estar à vista junto dele */}
        <div className="shrink-0 space-y-2 border-t p-3 sm:px-5 sm:py-4">
          <div className="grid gap-2 lg:grid-cols-2">
            <div
              className={cn(
                'flex items-center justify-between gap-3 rounded-xl border-2 px-3 py-2',
                ready && !consent && 'border-primary bg-primary/10',
              )}
            >
              <Label htmlFor="gallery-consent" className="text-sm font-semibold leading-snug">
                Tenho permissão para publicar isto, inclusive das pessoas que aparecem.
              </Label>
              <Switch id="gallery-consent" checked={consent} onCheckedChange={setConsent} disabled={sending} />
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl border-2 px-3 py-2">
              <Label htmlFor="gallery-anonymous" className="text-sm font-normal leading-snug">
                Não mostrar meu nome na galeria
                <span className="block text-xs text-muted-foreground">A administração continua vendo.</span>
              </Label>
              <Switch id="gallery-anonymous" checked={anonymous} onCheckedChange={setAnonymous} disabled={sending} />
            </div>
          </div>
          {ready && !consent && (
            <p role="status" className="text-center text-xs font-semibold text-primary">
              Para enviar, confirme que você tem permissão.
            </p>
          )}
          <Button
            size="lg"
            className="h-12 w-full"
            disabled={!ready || !consent || sending}
            onClick={mode === 'files' ? sendFiles : sendLink}
          >
            {sending ? <Loader2 className="animate-spin" /> : <Send />}
            {sending ? 'Enviando...' : 'Enviar para análise'}
          </Button>
        </div>

        <ConfirmDeleteDialog
          open={discarding}
          onOpenChange={setDiscarding}
          title="Descartar todos os arquivos?"
          description="As legendas que você escreveu também são apagadas."
          confirmText="Descartar"
          onConfirm={() => store.set((current) => ({ ...current, files: [] }))}
        />
      </DialogContent>
    </Dialog>
  );
}
