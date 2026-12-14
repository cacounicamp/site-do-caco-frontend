import { MissingRecord } from '@/shared/components/MissingRecord';
import { useRecord } from '@/shared/hooks/useRecord';
import { useEditRoute } from '@/shared/hooks/useEditRoute';
import { useState } from 'react';
import { MessageCircle, Pencil, RefreshCw, Trash2 } from 'lucide-react';
import { IconButton } from '@/shared/ui/icon-button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog';
import { Spinner } from '@/shared/components/Spinner';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { useConfirmLeave, useDiscardChanges } from '@/shared/hooks/useUnsavedChanges';
import { cn } from '@/shared/lib/utils';
import { COURSES } from '@/shared/utils/courses';
import type { WhatsAppGroup } from '../api/whatsappGroupsApi';
import { WhatsAppGroupForm } from '../components/WhatsAppGroupForm';
import { useDeleteWhatsAppGroup, useWhatsAppGroups } from '../hooks/useWhatsAppGroups';

export function AdminWhatsAppGroupsPage() {
  usePageTitle('Grupos de WhatsApp');
  const { data, error, isPending, isFetching, refetch } = useWhatsAppGroups();
  const deleteGroup = useDeleteWhatsAppGroup();
  const confirmLeave = useConfirmLeave();
  const groups = data ?? [];
  const { editing, edit: openEdit, close } = useEditRoute('/admin/grupos-whatsapp');
  const edited = useRecord(editing, data, (item) => item.id);
  const discard = useDiscardChanges();
  const [deleting, setDeleting] = useState<WhatsAppGroup | null>(null);

  // Trocar o grupo em edição descarta o que está no formulário
  const edit = (group: WhatsAppGroup) => {
    if (group.id === editing) return window.scrollTo({ top: 0, behavior: 'auto' });
    confirmLeave(() => openEdit(group.id));
  };

  const remove = () =>
    deleting &&
    deleteGroup.mutate(deleting.id, {
      onSuccess: () => {
        if (deleting.id !== editing) return;
        discard();
        close();
      },
    });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
            <MessageCircle className="h-7 w-7 text-success" />
            Grupos de WhatsApp
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Gerencie links por curso e ano de ingresso.</p>
        </div>
        <IconButton label="Atualizar" variant="outline" onClick={() => refetch()} disabled={isFetching}>
          <RefreshCw className={cn(isFetching && 'animate-spin')} />
        </IconButton>
      </div>

      {edited.missing ? (
        <MissingRecord message="Grupo não encontrado" onBack={close} />
      ) : edited.loading ? (
        <Spinner />
      ) : (
        <WhatsAppGroupForm key={editing ?? 'new'} group={edited.record ?? null} onClose={close} />
      )}

      <Card>
        <CardHeader>
          <CardTitle>Grupos cadastrados</CardTitle>
          <CardDescription>
            {groups.length > 0 ? `${groups.length} grupo(s) cadastrado(s)` : 'Nenhum grupo cadastrado ainda'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isPending ? (
            <Spinner />
          ) : error ? (
            <p role="alert" className="text-sm text-destructive">
              {error.message}
            </p>
          ) : groups.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Cadastre o primeiro grupo para que as pessoas vejam o botão na página de perfil.
            </p>
          ) : (
            <ul className="space-y-3">
              {groups.map((group) => (
                <li
                  key={group.id}
                  className="rounded-lg border p-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="font-medium">
                      {COURSES[group.course]} · {group.entryYear}
                    </p>
                    <a
                      href={group.whatsappLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-primary hover:underline break-all"
                    >
                      {group.whatsappLink}
                    </a>
                  </div>
                  <div className="flex items-center gap-1 self-end sm:self-auto">
                    <IconButton label="Editar" onClick={() => edit(group)}>
                      <Pencil />
                    </IconButton>
                    <IconButton
                      label="Remover"
                      className="text-destructive hover:text-destructive"
                      onClick={() => setDeleting(group)}
                    >
                      <Trash2 />
                    </IconButton>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <ConfirmDeleteDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Remover grupo de WhatsApp?"
        description={
          deleting
            ? `O grupo de ${COURSES[deleting.course]} (${deleting.entryYear}) será removido permanentemente.`
            : ''
        }
        confirmText="Remover"
        onConfirm={remove}
      />
    </div>
  );
}
