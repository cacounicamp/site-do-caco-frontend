import { useCloseIfMissing } from '@/shared/hooks/useCloseIfMissing';
import { useRecord } from '@/shared/hooks/useRecord';
import { useEditRoute } from '@/shared/hooks/useEditRoute';
import { useState } from 'react';
import { AlertTriangle, Plus } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/shared/ui/accordion';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog';
import { Spinner } from '@/shared/components/Spinner';
import type { Warning } from '../api/warningsApi';
import { useDeleteWarning, useExpireWarning, useWarnings } from '../hooks/useWarnings';
import { WarningFormDialog } from './WarningFormDialog';
import { WarningList } from './WarningList';
import { LoadErrorCard } from '@/shared/components/LoadError';

// Os mais recentes primeiro
const byStartDesc = (a: Warning, b: Warning) => new Date(b.startsAt).getTime() - new Date(a.startsAt).getTime();

/** Seção de avisos do painel: criar, editar, expirar e excluir. */
export function WarningsManager() {
  const { data, error, isPending, refetch } = useWarnings();
  const remove = useDeleteWarning();
  const expire = useExpireWarning();

  const { editing, create, edit, close } = useEditRoute('/admin/avisos', { list: '/admin', overlay: true });
  const edited = useRecord(editing, data, (warning) => warning.id);
  useCloseIfMissing(edited.missing, close, 'Aviso não encontrado');
  const [deleting, setDeleting] = useState<string | null>(null);

  if (isPending) {
    return <Spinner className="py-12" />;
  }

  if (error) {
    return <LoadErrorCard message={`Erro ao carregar avisos: ${error.message}`} onRetry={refetch} />;
  }

  const now = new Date();
  const sorted = [...data].sort(byStartDesc);
  const current = sorted.filter((warning) => new Date(warning.expiresAt) > now);
  const expired = sorted.filter((warning) => new Date(warning.expiresAt) <= now);

  const listProps = { onEdit: (warning: Warning) => edit(warning.id), onDelete: setDeleting };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <div>
              <CardTitle className="text-lg md:text-xl flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Avisos Ativos
              </CardTitle>
              <p className="text-xs md:text-sm text-muted-foreground mt-1">Avisos que ainda não expiraram</p>
            </div>
            <Button onClick={() => create()} size="sm">
              <Plus className="h-4 w-4" />
              Novo Aviso
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <WarningList
            warnings={current}
            emptyMessage="Nenhum aviso ativo ainda."
            onExpire={expire.mutate}
            {...listProps}
          />
        </CardContent>
      </Card>

      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value="expired-warnings" className="border-none">
          <Card>
            <CardHeader className="pb-3">
              <AccordionTrigger className="hover:no-underline [&[data-state=open]>div]:mb-2">
                <div className="flex-1">
                  <CardTitle className="text-lg md:text-xl flex items-center gap-2 text-left">
                    <AlertTriangle className="h-5 w-5 text-muted-foreground" />
                    Avisos Expirados ({expired.length})
                  </CardTitle>
                  <p className="text-xs md:text-sm text-muted-foreground text-left">
                    Avisos que já passaram da data de término
                  </p>
                </div>
              </AccordionTrigger>
            </CardHeader>
            <AccordionContent>
              <CardContent>
                <WarningList warnings={expired} emptyMessage="Nenhum aviso expirado." {...listProps} />
              </CardContent>
            </AccordionContent>
          </Card>
        </AccordionItem>
      </Accordion>

      <ConfirmDeleteDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting)}
        description="Tem certeza que deseja excluir este aviso? Esta ação não pode ser desfeita."
      />

      {(editing === null || edited.record) && (
        <WarningFormDialog key={editing ?? 'new'} warning={edited.record ?? null} onClose={close} />
      )}
    </>
  );
}
