import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog';

interface DiscardDraftDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function DiscardDraftDialog({ open, onOpenChange, onConfirm }: DiscardDraftDialogProps) {
  return (
    <ConfirmDeleteDialog
      open={open}
      onOpenChange={onOpenChange}
      onConfirm={onConfirm}
      title="Descartar rascunho?"
      description="Tudo o que foi preenchido e salvo neste rascunho será apagado deste navegador. Essa ação não pode ser desfeita."
      confirmText="Descartar"
    />
  );
}
