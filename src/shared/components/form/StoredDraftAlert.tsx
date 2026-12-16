import { useState, useSyncExternalStore, type ReactNode } from 'react';
import { DraftTab } from '@/shared/components/form/DraftTab';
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

  if (!stored || discarded) return null;

  const discard = () => {
    removeStoredDraft(draftKey);
    setDiscarded(true);
  };

  return <DraftTab message={message} onContinue={onContinue} onDiscard={discard} />;
}
