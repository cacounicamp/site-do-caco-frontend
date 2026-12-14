import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useBlocker } from 'react-router-dom';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/shared/ui/alert-dialog';
import { Button } from '@/shared/ui/button';
import {
  UnsavedChangesContext,
  type UnsavedChangesRegistry,
  type UnsavedEntry,
} from '../contexts/UnsavedChangesContext';

const release = (entries: Iterable<UnsavedEntry>) => {
  for (const entry of entries) {
    entry.released = entry.released || entry.dirty;
    entry.dirty = false;
  }
};

// Redirecionamentos obrigatórios (sessão expirada, perfil incompleto) não podem ficar presos
const FORCED_PATHS = ['/login', '/formulario-perfil'];

/** Precisa estar dentro de um data router, por causa do `useBlocker`. */
export function UnsavedChangesProvider({ children }: { children: ReactNode }) {
  const [entries] = useState(() => new Set<UnsavedEntry>());
  // Ação da própria tela esperando confirmação
  const [pending, setPending] = useState<{ action: () => void; draftOnly: boolean } | null>(null);

  const registry = useMemo<UnsavedChangesRegistry>(
    () => ({
      register(entry) {
        entries.add(entry);
        return () => entries.delete(entry);
      },
      confirm(action, scope = [...entries]) {
        const dirty = scope.filter((entry) => entry.dirty);
        if (dirty.length === 0) return action();
        // Quem confirma a saída já desistiu das mudanças: a navegação não pergunta de novo
        const discardAndRun = () => {
          release(dirty);
          action();
        };
        setPending({ action: discardAndRun, draftOnly: dirty.every((entry) => entry.draft) });
      },
      discard: () => release(entries),
    }),
    [entries],
  );

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      currentLocation.pathname !== nextLocation.pathname &&
      !FORCED_PATHS.includes(nextLocation.pathname) &&
      [...entries].some((entry) => entry.dirty),
  );

  // Fechar a aba ou recarregar: o navegador mostra o aviso dele
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if ([...entries].some((entry) => entry.dirty)) event.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [entries]);

  // O destino pode demorar a carregar: o diálogo fecha já no clique, para não dar tempo de um segundo
  const [answered, setAnswered] = useState<ReturnType<typeof useBlocker> | null>(null);
  const blocked = blocker.state === 'blocked' && blocker !== answered;
  const draftOnly = blocked
    ? [...entries].filter((entry) => entry.dirty).every((entry) => entry.draft)
    : pending?.draftOnly;

  const stay = () => {
    if (blocked) blocker.reset();
    setPending(null);
  };

  const leave = () => {
    if (blocked) {
      setAnswered(blocker);
      blocker.proceed();
    } else {
      pending?.action();
    }
    setPending(null);
  };

  return (
    <UnsavedChangesContext.Provider value={registry}>
      {children}
      <AlertDialog open={blocked || pending !== null} onOpenChange={(open) => !open && stay()}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sair sem salvar?</AlertDialogTitle>
            <AlertDialogDescription>
              {draftOnly
                ? 'O que você digitou ainda não foi enviado. O texto fica salvo como rascunho neste navegador, mas imagens e arquivos escolhidos serão perdidos.'
                : 'Você tem alterações não salvas. Se sair agora, elas serão perdidas.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Continuar editando</AlertDialogCancel>
            <Button type="button" variant="destructive" onClick={leave}>
              Sair sem salvar
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </UnsavedChangesContext.Provider>
  );
}
