import { useState } from 'react';
import { FileText } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { DiscardDraftDialog } from '@/shared/components/form/DiscardDraftDialog';

interface DraftBannerProps {
  onDiscard: () => void;
}

export function DraftBanner({ onDiscard }: DraftBannerProps) {
  const [confirming, setConfirming] = useState(false);

  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed p-3 text-sm"
    >
      <span className="flex items-center gap-2 text-muted-foreground">
        <FileText className="h-4 w-4" />
        Há um rascunho salvo neste navegador. Imagens e arquivos não são guardados.
      </span>
      <Button type="button" variant="ghost" size="sm" onClick={() => setConfirming(true)}>
        Descartar rascunho
      </Button>
      <DiscardDraftDialog open={confirming} onOpenChange={setConfirming} onConfirm={onDiscard} />
    </div>
  );
}
