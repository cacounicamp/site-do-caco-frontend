import { useState } from 'react';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { Label } from '@/shared/ui/label';
import { Textarea } from '@/shared/ui/textarea';
import { useReportItem } from '../../hooks/useGallery';

interface ReportDialogProps {
  itemId: string;
  onClose: () => void;
}

/** Monte com uma `key` por item: o texto não passa de uma denúncia para outra. */
export function ReportDialog({ itemId, onClose }: ReportDialogProps) {
  const report = useReportItem();
  const [reason, setReason] = useState('');

  return (
    <Dialog open onOpenChange={(open) => !open && !report.isPending && onClose()}>
      <DialogContent className="w-[calc(100%-1.5rem)] p-5">
        <DialogHeader>
          <DialogTitle>Denunciar este item</DialogTitle>
          <DialogDescription>
            Só a administração vê a denúncia. Se você aparece na foto ou no vídeo e quer que saia, pode dizer isso.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <Label htmlFor="report-reason">O que há de errado?</Label>
          <Textarea
            id="report-reason"
            value={reason}
            maxLength={1000}
            rows={4}
            onChange={(e) => setReason(e.target.value)}
          />
        </div>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button type="button" variant="outline" onClick={onClose} disabled={report.isPending}>
            Cancelar
          </Button>
          <Button
            type="button"
            disabled={!reason.trim() || report.isPending}
            onClick={() => report.mutate({ itemId, reason: reason.trim() }, { onSuccess: onClose })}
          >
            Enviar denúncia
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
