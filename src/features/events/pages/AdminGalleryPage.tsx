import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import { LineTabsList, LineTabsTrigger, Tabs, TabsContent } from '@/shared/ui/tabs';
import type { GalleryReport } from '../api/galleryApi';
import { GalleryMedia } from '../components/GalleryMedia';
import { EventsAdminTabs } from '../components/admin/EventsAdminTabs';
import { Paged } from '../components/admin/moderation/Paged';
import { PendingTab } from '../components/admin/moderation/PendingTab';
import { CountBadge } from '@/shared/ui/count-badge';
import { useDismissReport, usePendingCount, useReportCount, useReports, useTakeDown } from '../hooks/useGallery';
import { formatDay } from '../utils/dates';

const GRID = 'grid gap-4 sm:grid-cols-2 xl:grid-cols-3';

/**
 * A legenda como foi escrita. No site ela é renderizada como markdown, e quem modera
 * precisa ver o que há por trás de um link antes de aprovar.
 */
function RawCaption({ text }: { text: string | null }) {
  if (!text) return <p className="text-sm italic text-muted-foreground">Sem legenda.</p>;
  return <p className="max-h-32 overflow-y-auto whitespace-pre-wrap break-words text-sm">{text}</p>;
}

function Media({ type, url }: { type: 'IMAGE' | 'VIDEO'; url: string | null }) {
  if (!url) {
    return (
      <p className="flex aspect-[4/3] items-center justify-center bg-muted p-4 text-center text-sm text-muted-foreground">
        O arquivo não está disponível.
      </p>
    );
  }
  return (
    <GalleryMedia
      type={type}
      url={url}
      alt="Prévia do envio"
      className={cn('aspect-[4/3]', type === 'IMAGE' ? '!object-contain' : 'bg-neutral-900')}
    />
  );
}

interface ReportCardProps {
  report: GalleryReport;
  disabled: boolean;
  onDismiss: () => void;
  onTakeDown: () => void;
}

function ReportCard({ report, disabled, onDismiss, onTakeDown }: ReportCardProps) {
  return (
    <li className="flex flex-col overflow-hidden rounded-xl border bg-card">
      <Media type={report.item.type} url={report.item.mediaUrl} />
      <div className="flex flex-1 flex-col gap-3 p-3">
        <div className="space-y-1">
          <p className="font-display font-semibold leading-tight">{report.eventTitle}</p>
          <p className="break-all text-xs text-muted-foreground">
            Denúncia de {report.reporterName} · {report.reporterEmail} · {formatDay(report.createdAt)}
          </p>
        </div>
        <p className="max-h-32 overflow-y-auto whitespace-pre-wrap break-words rounded-lg bg-rainbow-rose-fill p-3 text-sm text-rainbow-rose-ink">
          {report.reason}
        </p>
        {report.item.caption && <RawCaption text={report.item.caption} />}
        <div className="mt-auto flex flex-wrap gap-2">
          <Button variant="outline" className="flex-1" disabled={disabled} onClick={onDismiss}>
            Manter no site
          </Button>
          <Button variant="destructive" className="flex-1" disabled={disabled} onClick={onTakeDown}>
            <Trash2 /> Tirar do ar
          </Button>
        </div>
      </div>
    </li>
  );
}

function ReportsTab() {
  const [page, setPage] = useState(0);
  const list = useReports(page);
  const dismiss = useDismissReport();
  const takeDown = useTakeDown();
  const [removing, setRemoving] = useState<GalleryReport | null>(null);

  if (!list.scrolling && page > 0 && !list.isFetching && !list.error && list.items.length === 0) setPage(page - 1);

  const changePage = (next: number) => {
    window.scrollTo({ top: 0 });
    setPage(next);
  };

  return (
    <Paged
      list={list}
      page={page}
      onPageChange={changePage}
      empty="Nenhuma denúncia"
      emptyDescription="Se alguém denunciar uma foto ou um vídeo publicado, a denúncia aparece aqui."
    >
      <ul className={GRID}>
        {list.items.map((report) => (
          <ReportCard
            key={report.id}
            report={report}
            disabled={dismiss.isPending || takeDown.isPending}
            onDismiss={() => dismiss.mutate(report.id)}
            onTakeDown={() => setRemoving(report)}
          />
        ))}
      </ul>

      <ConfirmDeleteDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        title="Tirar este item do ar?"
        description="Ele sai da galeria do evento e o arquivo é apagado. Não dá para desfazer."
        confirmText="Tirar do ar"
        onConfirm={() => removing && takeDown.mutate({ eventId: removing.eventId, itemId: removing.item.id })}
      />
    </Paged>
  );
}

export function AdminGalleryPage() {
  usePageTitle('Moderação da galeria');
  const { data: pending = 0 } = usePendingCount();
  const { data: reports = 0 } = useReportCount();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Eventos</h1>
      </div>

      <EventsAdminTabs />
      <p className="text-sm text-muted-foreground">
        O que estudantes enviam para os eventos só aparece no site depois de aprovado aqui.
      </p>

      <Tabs defaultValue="pending">
        <LineTabsList className="mb-6">
          <LineTabsTrigger value="pending" className="gap-2">
            Para revisar
            <CountBadge count={pending} label="envios" />
          </LineTabsTrigger>
          <LineTabsTrigger value="reports" className="gap-2">
            Denúncias
            <CountBadge count={reports} label="em aberto" alert />
          </LineTabsTrigger>
        </LineTabsList>
        <TabsContent value="pending">
          <PendingTab />
        </TabsContent>
        <TabsContent value="reports">
          <ReportsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
