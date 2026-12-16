import { useCloseIfMissing } from '@/shared/hooks/useCloseIfMissing';
import { useRecord } from '@/shared/hooks/useRecord';
import { useEditRoute } from '@/shared/hooks/useEditRoute';
import { useState } from 'react';
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { arrayMove, rectSortingStrategy, SortableContext, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/shared/ui/accordion';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog';
import { Spinner } from '@/shared/components/Spinner';
import type { BannerSummary } from '../api/bannersApi';
import {
  useActiveBanners,
  useDeleteBanner,
  useInactiveBanners,
  useReorderBanners,
  useToggleBanner,
} from '../hooks/useBanners';
import { BannerFormDialog } from './BannerFormDialog';
import { BannerItem } from './BannerItem';
import { LoadErrorCard } from '@/shared/components/LoadError';

const GRID = 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 pb-4';

/** Seção de banners do painel: criar, editar, ativar, reordenar e excluir. */
export function BannersManager() {
  const active = useActiveBanners();
  const inactive = useInactiveBanners();
  const reorder = useReorderBanners();
  const toggle = useToggleBanner();
  const remove = useDeleteBanner();

  const { editing, create, edit, close } = useEditRoute('/admin/banners', { list: '/admin', overlay: true });
  const loaded = active.data && inactive.data ? [...active.data, ...inactive.data] : undefined;
  const edited = useRecord(editing, loaded, (banner) => banner.id);
  useCloseIfMissing(edited.missing, close, 'Banner não encontrado');
  const [deleting, setDeleting] = useState<string | null>(null);
  // A ordem solta precisa entrar no mesmo render em que o arrasto acaba. O cache avisa depois,
  // e nesse intervalo os banners voltariam ao lugar antigo por um instante.
  const [dropped, setDropped] = useState<BannerSummary[] | null>(null);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
    // No toque o mesmo gesto rola a página: só vira arrasto depois de segurar
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const activeBanners = dropped ?? active.data ?? [];
  const inactiveBanners = inactive.data ?? [];

  const handleDragEnd = ({ active: dragged, over }: DragEndEvent) => {
    if (!over || dragged.id === over.id) return;
    const from = activeBanners.findIndex((banner) => banner.id === dragged.id);
    const to = activeBanners.findIndex((banner) => banner.id === over.id);
    if (from === -1 || to === -1) return;
    const reordered = arrayMove(activeBanners, from, to);
    setDropped(reordered);
    reorder.mutate(reordered, { onSettled: () => setDropped(null) });
  };

  if (active.isPending || inactive.isPending) {
    return <Spinner className="py-12" />;
  }

  const error = active.error ?? inactive.error;
  if (error) {
    return (
      <LoadErrorCard
        message={`Erro ao carregar banners: ${error.message}`}
        onRetry={() => {
          active.refetch();
          inactive.refetch();
        }}
      />
    );
  }

  const itemProps = {
    onEdit: (banner: BannerSummary) => edit(banner.id),
    onToggle: toggle.mutate,
    onDelete: setDeleting,
  };

  return (
    <>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg md:text-xl">Banners Ativos</CardTitle>
            <p className="text-xs md:text-sm text-muted-foreground">
              Arraste a imagem para reordenar. Na tela de toque, segure antes de arrastar.
            </p>
          </CardHeader>
          <CardContent>
            <SortableContext items={activeBanners.map((banner) => banner.id)} strategy={rectSortingStrategy}>
              <div className={GRID}>
                {activeBanners.map((banner) => (
                  <BannerItem key={banner.id} banner={banner} isActive {...itemProps} />
                ))}

                <button
                  type="button"
                  onClick={() => create()}
                  aria-label="Criar banner"
                  className="flex min-h-32 w-full items-center justify-center rounded-lg border-2 border-dashed border-input hover:border-primary hover:bg-muted"
                >
                  <Plus className="h-8 w-8 text-muted-foreground" />
                </button>
              </div>
            </SortableContext>

            {activeBanners.length === 0 && (
              <p className="text-center py-8 text-sm md:text-base text-muted-foreground">Nenhum banner ativo ainda.</p>
            )}
          </CardContent>
        </Card>

        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="inactive-banners">
            <Card>
              <CardHeader className="pb-3">
                <AccordionTrigger className="hover:no-underline [&[data-state=open]>div]:mb-2">
                  <div className="flex-1">
                    <CardTitle className="text-lg md:text-xl text-left">
                      Banners Inativos ({inactiveBanners.length})
                    </CardTitle>
                    <p className="text-xs md:text-sm text-muted-foreground text-left">
                      Banners ativados vão para o final da lista ativa.
                    </p>
                  </div>
                </AccordionTrigger>
              </CardHeader>
              <AccordionContent>
                <CardContent>
                  <div className={GRID}>
                    {inactiveBanners.map((banner) => (
                      <BannerItem key={banner.id} banner={banner} isActive={false} {...itemProps} />
                    ))}
                  </div>
                  {inactiveBanners.length === 0 && (
                    <p className="text-center py-8 text-sm md:text-base text-muted-foreground">
                      Nenhum banner inativo.
                    </p>
                  )}
                </CardContent>
              </AccordionContent>
            </Card>
          </AccordionItem>
        </Accordion>
      </DndContext>

      <ConfirmDeleteDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting)}
        description={`Excluir o banner "${loaded?.find((banner) => banner.id === deleting)?.title ?? ''}"? Essa ação não pode ser desfeita.`}
      />

      {(editing === null || edited.record) && (
        <BannerFormDialog key={editing ?? 'new'} banner={edited.record ?? null} onClose={close} />
      )}
    </>
  );
}
