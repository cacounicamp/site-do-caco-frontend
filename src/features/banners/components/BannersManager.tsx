import { useState } from 'react';
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { arrayMove, rectSortingStrategy, SortableContext, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/shared/ui/accordion';
import { Button } from '@/shared/ui/button';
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

const GRID = 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 md:gap-4 pb-4';

/** Seção de banners do painel: criar, editar, ativar, reordenar e excluir. */
export function BannersManager() {
  const active = useActiveBanners();
  const inactive = useInactiveBanners();
  const reorder = useReorderBanners();
  const toggle = useToggleBanner();
  const remove = useDeleteBanner();

  // undefined: formulário fechado; null: criando; objeto: editando
  const [editing, setEditing] = useState<BannerSummary | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const activeBanners = active.data ?? [];
  const inactiveBanners = inactive.data ?? [];

  const handleDragEnd = ({ active: dragged, over }: DragEndEvent) => {
    if (!over || dragged.id === over.id) return;
    const from = activeBanners.findIndex((banner) => banner.id === dragged.id);
    const to = activeBanners.findIndex((banner) => banner.id === over.id);
    if (from === -1 || to === -1) return;
    reorder.mutate(arrayMove(activeBanners, from, to));
  };

  if (active.isPending || inactive.isPending) {
    return <Spinner className="py-12" />;
  }

  const error = active.error ?? inactive.error;
  if (error) {
    return (
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 p-6">
          <p role="alert" className="text-sm text-destructive">
            Erro ao carregar banners: {error.message}
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              active.refetch();
              inactive.refetch();
            }}
          >
            Tentar novamente
          </Button>
        </CardContent>
      </Card>
    );
  }

  const itemProps = { onEdit: setEditing, onToggle: toggle.mutate, onDelete: setDeleting };

  return (
    <>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg md:text-xl">Banners Ativos</CardTitle>
            <p className="text-xs md:text-sm text-muted-foreground">
              Arraste para reordenar. Use o botão para desativar.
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
                  onClick={() => setEditing(null)}
                  aria-label="Criar banner"
                  className="w-full aspect-[21/9] rounded-lg border-2 border-dashed border-primary/30 hover:border-primary hover:bg-primary/5 transition-colors flex items-center justify-center group"
                >
                  <Plus className="h-8 w-8 md:h-12 md:w-12 text-primary/50 group-hover:text-primary transition-colors" />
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
                      Use o botão para ativar. Banners ativados vão para o final da lista ativa.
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
        description="Tem certeza que deseja excluir este banner? Esta ação não pode ser desfeita."
      />

      {editing !== undefined && <BannerFormDialog banner={editing} onClose={() => setEditing(undefined)} />}
    </>
  );
}
