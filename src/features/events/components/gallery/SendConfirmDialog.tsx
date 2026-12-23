import { useState } from 'react';
import { Send } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { Label } from '@/shared/ui/label';
import { Switch } from '@/shared/ui/switch';

interface SendConfirmDialogProps {
  anonymous: boolean;
  onAnonymousChange: (anonymous: boolean) => void;
  onClose: () => void;
  onConfirm: () => void;
}

/**
 * A segunda etapa do envio: a permissão de publicar, que a pessoa marca de propósito, e se o nome
 * aparece. Monte só enquanto aberto: a permissão não passa de um envio para o outro.
 */
export function SendConfirmDialog({ anonymous, onAnonymousChange, onClose, onConfirm }: SendConfirmDialogProps) {
  const [consent, setConsent] = useState(false);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[calc(100%-1.5rem)] p-5">
        <DialogHeader className="pr-8 text-left">
          <DialogTitle>Antes de enviar</DialogTitle>
          <DialogDescription>A administração analisa tudo antes de aparecer no site.</DialogDescription>
        </DialogHeader>

        <div className="divide-y rounded-xl border">
          <div className="flex items-center justify-between gap-3 px-3 py-2.5">
            <Label htmlFor="gallery-consent" className="text-sm font-semibold leading-snug">
              Tenho permissão para publicar isto, inclusive das pessoas que aparecem.
            </Label>
            <Switch id="gallery-consent" checked={consent} onCheckedChange={setConsent} />
          </div>
          <div className="flex items-center justify-between gap-3 px-3 py-2.5">
            <Label htmlFor="gallery-anonymous" className="text-sm font-normal leading-snug">
              Não mostrar meu nome na galeria
              <span className="block text-xs text-muted-foreground">A administração continua vendo.</span>
            </Label>
            <Switch id="gallery-anonymous" checked={anonymous} onCheckedChange={onAnonymousChange} />
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Voltar
          </Button>
          <Button disabled={!consent} onClick={onConfirm}>
            <Send /> Enviar para análise
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
