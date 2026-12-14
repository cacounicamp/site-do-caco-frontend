import { useState, useSyncExternalStore, type ReactNode } from 'react';
import { PenTool, Trash2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { DiscardDraftDialog } from '@/shared/components/form/DiscardDraftDialog';
import { hasStoredDraft, removeStoredDraft } from '@/shared/hooks/useDraft';

// O localStorage não avisa mudanças na própria aba; basta ler ao montar
const noSubscription = () => () => {};

interface StoredDraftAlertProps {
  draftKey: string;
  message: ReactNode;
  onContinue: () => void;
}

/** Para listas: avisa que há um rascunho de criação salvo. */
export function StoredDraftAlert({ draftKey, message, onContinue }: StoredDraftAlertProps) {
  // Conferido de novo depois de montar, quando o formulário que acabou de fechar já gravou o rascunho
  const stored = useSyncExternalStore(noSubscription, () => hasStoredDraft(draftKey));
  const [discarded, setDiscarded] = useState(false);
  const [confirming, setConfirming] = useState(false);

  if (!stored || discarded) return null;

  const discard = () => {
    removeStoredDraft(draftKey);
    setDiscarded(true);
  };

  return (
    <Alert>
      <PenTool className="h-4 w-4" />
      <AlertTitle>Rascunho encontrado</AlertTitle>
      <AlertDescription className="flex flex-wrap items-center justify-between gap-2 mt-2">
        <span>{message}</span>
        <span className="flex gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => setConfirming(true)}>
            <Trash2 className="w-3 h-3" /> Descartar
          </Button>
          <Button type="button" size="sm" onClick={onContinue}>
            Continuar editando
          </Button>
        </span>
      </AlertDescription>
      <DiscardDraftDialog open={confirming} onOpenChange={setConfirming} onConfirm={discard} />
    </Alert>
  );
}
