import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/shared/lib/utils';
import { CountBadge } from '@/shared/ui/count-badge';
import { usePendingReportCount } from '../../hooks/useReports';
import { usePendingSubmissionCount } from '../../hooks/useSubmissions';

const TABS = [
  { to: '/admin/provas', label: 'Provas' },
  { to: '/admin/provas/envios', label: 'Envios' },
  { to: '/admin/provas/denuncias', label: 'Denúncias' },
] as const;

/** As telas do banco de provas no painel. São endereços, então as abas são links. */
export function ExamAdminTabs() {
  const { pathname } = useLocation();
  const submissions = usePendingSubmissionCount().data ?? 0;
  const reports = usePendingReportCount().data ?? 0;
  // As outras abas vivem dentro de /admin/provas: a primeira só vale quando nenhuma outra casa
  const current = TABS.slice(1).find(({ to }) => pathname.startsWith(to))?.to ?? TABS[0].to;

  return (
    <nav aria-label="Seções do banco de provas" className="flex gap-1 overflow-x-auto border-b">
      {TABS.map(({ to, label }) => (
        <Link
          key={to}
          to={to}
          aria-current={to === current ? 'page' : undefined}
          className={cn(
            '-mb-px flex h-11 shrink-0 items-center gap-2 border-b-2 px-4 text-sm font-semibold',
            to === current
              ? 'border-primary text-foreground'
              : 'border-transparent text-muted-foreground hover:text-foreground',
          )}
        >
          {label}
          {to.endsWith('envios') && <CountBadge count={submissions} label="para revisar" />}
          {to.endsWith('denuncias') && <CountBadge count={reports} label="para analisar" alert />}
        </Link>
      ))}
    </nav>
  );
}
