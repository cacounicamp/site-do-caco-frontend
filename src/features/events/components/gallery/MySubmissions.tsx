import { useState } from 'react';
import { ChevronRight, Images, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { MediaThumb } from '../MediaThumb';
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog';
import { Button } from '@/shared/ui/button';
import { IconButton } from '@/shared/ui/icon-button';
import { cn } from '@/shared/lib/utils';
import type { Submission, SubmissionStatus } from '../../api/galleryApi';
import { useWithdrawSubmission } from '../../hooks/useGallery';

const STATUS: Record<SubmissionStatus, { label: string; style: string }> = {
  UPLOADING: { label: 'Envio incompleto', style: 'bg-muted text-muted-foreground' },
  PROCESSING: { label: 'Preparando o vídeo', style: 'bg-rainbow-blue-fill text-rainbow-blue-ink' },
  PENDING: { label: 'Em análise', style: 'bg-rainbow-yellow-fill text-rainbow-yellow-ink' },
  APPROVED: { label: 'Na galeria', style: 'bg-rainbow-green-fill text-rainbow-green-ink' },
  REJECTED: { label: 'Não publicado', style: 'bg-muted text-muted-foreground' },
  FAILED: { label: 'Não deu certo', style: 'bg-rainbow-rose-fill text-rainbow-rose-ink' },
};

function summary(items: Submission[]) {
  const count = (...statuses: SubmissionStatus[]) => items.filter((item) => statuses.includes(item.status)).length;
  const waiting = count('PROCESSING', 'PENDING');
  const published = count('APPROVED');
  return [waiting && `${waiting} em análise`, published && `${published} na galeria`].filter(Boolean).join(' · ');
}

/**
 * O que a pessoa já mandou para este evento, e em que pé está. Na página é só uma linha,
 * para quem mandou bastante não ter que rolar por cima dos próprios envios até a galeria.
 */
export function MySubmissions({ items }: { items: Submission[] }) {
  const withdraw = useWithdrawSubmission();
  const [removing, setRemoving] = useState<Submission | null>(null);
  const [open, setOpen] = useState(false);
  if (items.length === 0) return null;

  const published = removing?.status === 'APPROVED';

  return (
    <>
      <Button
        variant="outline"
        className="h-12 w-full justify-start gap-3 px-4 sm:w-auto"
        onClick={() => setOpen(true)}
      >
        <Images />
        <span className="font-semibold">Seus envios ({items.length})</span>
        <span className="min-w-0 truncate text-xs font-normal text-muted-foreground">{summary(items)}</span>
        <ChevronRight className="ml-auto" />
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90dvh] w-[calc(100%-1.5rem)] grid-cols-1 gap-4 overflow-y-auto p-4 sm:p-5">
          <DialogHeader className="pr-8 text-left">
            <DialogTitle>Seus envios</DialogTitle>
            <DialogDescription>O que você mandou para a galeria deste evento.</DialogDescription>
          </DialogHeader>
          <ul className="space-y-2">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-3 rounded-xl border bg-card p-2">
                <MediaThumb
                  type={item.type}
                  url={item.mediaUrl}
                  thumbnailUrl={item.thumbnailUrl}
                  fit="contain"
                  className="h-24 w-24 shrink-0 rounded-lg"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <span
                    className={cn(
                      'inline-block rounded-full px-2.5 py-0.5 text-xs font-bold',
                      STATUS[item.status].style,
                    )}
                  >
                    {STATUS[item.status].label}
                  </span>
                  {item.failureReason ? (
                    <p className="text-xs text-destructive">{item.failureReason}</p>
                  ) : (
                    item.caption && (
                      <p className="line-clamp-2 break-words text-sm text-muted-foreground">{item.caption}</p>
                    )
                  )}
                </div>
                <IconButton
                  label={item.status === 'APPROVED' ? 'Tirar da galeria' : 'Retirar envio'}
                  disabled={withdraw.isPending}
                  onClick={() => setRemoving(item)}
                >
                  <Trash2 />
                </IconButton>
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={published ? 'Tirar da galeria?' : 'Retirar este envio?'}
        description={
          published
            ? 'Ele sai da galeria do evento e o arquivo é apagado. Não dá para desfazer.'
            : 'O envio é apagado. Não dá para desfazer.'
        }
        confirmText={published ? 'Tirar da galeria' : 'Retirar'}
        onConfirm={() => removing && withdraw.mutate(removing.id)}
      />
    </>
  );
}
