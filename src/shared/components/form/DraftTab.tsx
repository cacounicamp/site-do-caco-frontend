import { useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { FileText, Trash2 } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover';
import { DiscardDraftDialog } from '@/shared/components/form/DiscardDraftDialog';

interface DraftTabProps {
  message: ReactNode;
  onDiscard: () => void;
  /** Sem ele, a única ação é descartar (o rascunho já está aberto). */
  onContinue?: () => void;
}

/**
 * O aviso de rascunho. Não ocupa lugar na página: é uma aba na borda direita da tela
 * ou, dentro de um diálogo, um ícone no canto dele. O texto e as ações abrem no clique.
 */
export function DraftTab({ message, onDiscard, onContinue }: DraftTabProps) {
  const [target, setTarget] = useState<Element | null>(null);
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const inDialog = target !== null && target !== document.body;

  const tab = (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {inDialog ? (
          <button
            type="button"
            aria-label="Rascunho salvo"
            className="absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-rainbow-yellow-fill text-rainbow-yellow-ink sm:left-auto sm:right-12 sm:top-2"
          >
            <FileText className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            aria-label="Rascunho salvo"
            className="fixed right-0 top-1/3 z-30 flex w-7 flex-col items-center gap-2 rounded-l-xl border border-r-0 border-rainbow-yellow-ink/25 bg-rainbow-yellow-fill py-3 text-rainbow-yellow-ink shadow-md md:w-8"
          >
            <FileText className="h-4 w-4" />
            <span className="text-xs font-semibold [writing-mode:vertical-rl]">Rascunho</span>
          </button>
        )}
      </PopoverTrigger>
      <PopoverContent
        side={inDialog ? 'bottom' : 'left'}
        collisionPadding={12}
        className="w-64 space-y-3 rounded-xl"
        aria-label="Rascunho salvo"
      >
        <p className="text-sm">{message}</p>
        <div className="flex flex-col gap-2">
          {onContinue && (
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setOpen(false);
                onContinue();
              }}
            >
              Continuar editando
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setOpen(false);
              setConfirming(true);
            }}
          >
            <Trash2 /> Descartar rascunho
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );

  return (
    <>
      {/* Só descobre onde está. Escondido, não conta para o espaçamento de quem o contém */}
      <span hidden ref={(node) => setTarget(node ? (node.closest('[role=dialog]') ?? document.body) : null)} />
      {target && createPortal(tab, target)}
      <DiscardDraftDialog open={confirming} onOpenChange={setConfirming} onConfirm={onDiscard} />
    </>
  );
}
