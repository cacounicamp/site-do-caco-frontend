import { useState } from 'react';
import { Copy, Sparkles } from 'lucide-react';
import { BoredFrog } from '@/shared/components/BoredFrog';
import { EmptyState } from '@/shared/components/EmptyState';
import { InfiniteSentinel } from '@/shared/components/InfiniteSentinel';
import { LoadError } from '@/shared/components/LoadError';
import { Pager } from '@/shared/components/Pager';
import { Spinner } from '@/shared/components/Spinner';
import { useEditRoute } from '@/shared/hooks/useEditRoute';
import { usePagedList } from '@/shared/hooks/usePagedList';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { Badge } from '@/shared/ui/badge';
import { submissionsApi } from '../api/submissionsApi';
import { ExamAdminTabs } from '../components/admin/ExamAdminTabs';
import { SubmissionReviewDialog } from '../components/admin/SubmissionReviewDialog';
import { submissionKeys } from '../hooks/useSubmissions';
import type { Submission } from '../utils/submission';
import { choiceName, hasDuplicates } from '../utils/submissionLabels';

function SubmissionCard({ submission, onOpen }: { submission: Submission; onOpen: () => void }) {
  const { subject, type, professor, year, submittedOn } = submission;
  const suggestion = subject.suggested || type.suggested || professor?.suggested;

  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        className="flex h-full w-full flex-col gap-1 rounded-xl border bg-card p-3 text-left hover:border-primary"
      >
        <span className="font-mono text-sm font-bold">{subject.code ?? 'Sem código'}</span>
        <span className="text-sm">{choiceName(subject, '')}</span>
        <span className="text-sm text-muted-foreground">
          {choiceName(type, '')} · {year ?? 'Desconhecido'} · {choiceName(professor, 'Sem professorie')}
        </span>
        <span className="mt-auto flex flex-wrap items-center gap-2 pt-1 text-xs text-muted-foreground">
          Enviado em {submittedOn.split('-').reverse().join('/')}
          {suggestion && (
            <Badge variant="secondary" className="gap-1">
              <Sparkles className="h-3 w-3" aria-hidden /> Tem sugestão
            </Badge>
          )}
          {hasDuplicates(submission) && (
            <Badge variant="destructive" className="gap-1">
              <Copy className="h-3 w-3" aria-hidden /> Possível repetida
            </Badge>
          )}
        </span>
      </button>
    </li>
  );
}

export function AdminSubmissionsPage() {
  usePageTitle('Envios de provas');
  const [page, setPage] = useState(0);
  const list = usePagedList(submissionKeys.list, (target) => submissionsApi.list(target), page);
  const review = useEditRoute('/admin/provas/envios', { overlay: true });

  // Aprovar o único envio da última página deixaria a tela vazia
  if (page > 0 && !list.isFetching && page >= list.totalPages) setPage(Math.max(0, list.totalPages - 1));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Banco de Provas</h1>
        <p className="text-muted-foreground">O que estudantes enviaram, do mais antigo ao mais novo.</p>
      </div>
      <ExamAdminTabs />

      {list.error ? (
        <LoadError message={`Erro ao carregar os envios: ${list.error.message}`} onRetry={list.refetch} />
      ) : list.isPending ? (
        <Spinner className="py-12" />
      ) : list.items.length === 0 ? (
        <EmptyState art={<BoredFrog />} title="Nada para revisar">
          O brejo está quieto.
        </EmptyState>
      ) : (
        <>
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {list.items.map((submission) => (
              <SubmissionCard key={submission.id} submission={submission} onOpen={() => review.edit(submission.id)} />
            ))}
          </ul>
          {list.scrolling ? (
            <InfiniteSentinel {...list.more} />
          ) : (
            <Pager page={page} totalPages={list.totalPages} disabled={list.isPlaceholderData} onChange={setPage} />
          )}
        </>
      )}

      {typeof review.editing === 'string' && (
        <SubmissionReviewDialog key={review.editing} id={review.editing} onClose={review.close} />
      )}
    </div>
  );
}
