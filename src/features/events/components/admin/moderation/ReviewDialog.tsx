import { useEffect } from 'react';
import { Check, ChevronLeft, ChevronRight, EyeOff, X } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { IconButton } from '@/shared/ui/icon-button';
import type { ModerationItem } from '../../../api/galleryApi';
import { formatDay } from '../../../utils/dates';
import { GalleryMedia } from '../../GalleryMedia';

interface ReviewDialogProps {
  /** Na ordem em que aparecem na tela. */
  items: ModerationItem[];
  index: number;
  disabled: boolean;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  onApprove: (item: ModerationItem) => void;
  onReject: (item: ModerationItem) => void;
}

/** Um envio por vez, grande, com tudo que é preciso para decidir. Decidir leva ao próximo. */
export function ReviewDialog({
  items,
  index,
  disabled,
  onIndexChange,
  onClose,
  onApprove,
  onReject,
}: ReviewDialogProps) {
  const item = items[index];
  const count = items.length;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      // As setas também avançam um vídeo que esteja com o foco
      if (event.target instanceof HTMLVideoElement) return;
      if (event.key === 'ArrowLeft' && index > 0) onIndexChange(index - 1);
      if (event.key === 'ArrowRight' && index < count - 1) onIndexChange(index + 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, count, onIndexChange]);

  if (!item) return null;
  const { submission } = item;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex h-[100dvh] max-h-[100dvh] w-full max-w-6xl flex-col gap-0 overflow-hidden p-0 sm:h-[90dvh] sm:w-[calc(100%-2rem)]">
        <DialogHeader className="shrink-0 space-y-0.5 border-b px-4 py-3 pr-12 text-left">
          <DialogTitle className="line-clamp-2 text-base">{item.eventTitle}</DialogTitle>
          <DialogDescription className="text-xs">
            {index + 1} de {count}
          </DialogDescription>
        </DialogHeader>

        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          <div className="relative flex h-[46%] shrink-0 items-center justify-center bg-neutral-950 lg:h-auto lg:flex-1">
            {submission.mediaUrl ? (
              <GalleryMedia
                key={submission.id}
                type={submission.type}
                url={submission.mediaUrl}
                alt="Envio em revisão"
                className="h-full w-full !object-contain"
              />
            ) : (
              <p className="p-6 text-center text-sm text-white/70">O arquivo não está disponível.</p>
            )}
          </div>

          <div className="flex min-h-0 flex-1 flex-col lg:w-96 lg:flex-none lg:border-l">
            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Legenda</h3>
                {/* Sem renderizar o markdown: quem modera precisa ver o que há por trás de um link */}
                {submission.caption ? (
                  <p className="whitespace-pre-wrap break-words text-base leading-relaxed">{submission.caption}</p>
                ) : (
                  <p className="text-sm italic text-muted-foreground">Sem legenda.</p>
                )}
              </div>
              <div className="space-y-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Quem enviou</h3>
                <p className="text-sm font-semibold">{item.uploaderName}</p>
                <p className="break-all text-sm text-muted-foreground">{item.uploaderEmail}</p>
                {submission.createdAt && (
                  <p className="text-sm text-muted-foreground">Em {formatDay(submission.createdAt)}</p>
                )}
                {submission.anonymous && (
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
                    <EyeOff className="h-4 w-4" /> Pediu para não mostrar o nome
                  </p>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 border-t p-3">
              <IconButton
                label="Envio anterior"
                className="h-12 w-12"
                disabled={index === 0}
                onClick={() => onIndexChange(index - 1)}
              >
                <ChevronLeft />
              </IconButton>
              <Button variant="outline" className="h-12 flex-1" disabled={disabled} onClick={() => onReject(item)}>
                <X /> Recusar
              </Button>
              <Button className="h-12 flex-1" disabled={disabled} onClick={() => onApprove(item)}>
                <Check /> Aprovar
              </Button>
              <IconButton
                label="Próximo envio"
                className="h-12 w-12"
                disabled={index >= count - 1}
                onClick={() => onIndexChange(index + 1)}
              >
                <ChevronRight />
              </IconButton>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
