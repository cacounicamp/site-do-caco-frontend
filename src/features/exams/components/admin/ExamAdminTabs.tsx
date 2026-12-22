import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/shared/lib/utils';
import { CountBadge } from '@/shared/ui/count-badge';
import { usePendingSubmissionCount } from '../../hooks/useSubmissions';

const TABS = [
  { to: '/admin/provas', label: 'Provas' },
  { to: '/admin/provas/envios', label: 'Envios' },
];

/** As duas telas do banco de provas no painel. São endereços, então as abas são links. */
export function ExamAdminTabs() {
  const { pathname } = useLocation();
  const { data: pending = 0 } = usePendingSubmissionCount();
  const onSubmissions = pathname.startsWith('/admin/provas/envios');

  return (
    <nav aria-label="Seções do banco de provas" className="flex gap-1 border-b">
      {TABS.map(({ to, label }) => {
        const current = to.endsWith('envios') === onSubmissions;
        return (
          <Link
            key={to}
            to={to}
            aria-current={current ? 'page' : undefined}
            className={cn(
              '-mb-px flex h-11 items-center gap-2 border-b-2 px-4 text-sm font-semibold',
              current
                ? 'border-primary text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground',
            )}
          >
            {label}
            {to.endsWith('envios') && <CountBadge count={pending} label="para revisar" />}
          </Link>
        );
      })}
    </nav>
  );
}
