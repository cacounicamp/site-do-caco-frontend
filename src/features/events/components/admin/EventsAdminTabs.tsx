import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/shared/lib/utils';
import { CountBadge } from '@/shared/ui/count-badge';
import { usePendingCount, useReportCount } from '../../hooks/useGallery';

const TABS = [
  { to: '/admin/eventos', label: 'Eventos' },
  { to: '/admin/eventos/galeria', label: 'Galeria' },
];

/** As duas telas da seção de eventos do painel. São endereços, então as abas são links. */
export function EventsAdminTabs() {
  const { pathname } = useLocation();
  const { data: pending = 0 } = usePendingCount();
  const { data: reports = 0 } = useReportCount();

  return (
    <nav aria-label="Seções de eventos" className="flex gap-1 border-b">
      {TABS.map(({ to, label }) => (
        <Link
          key={to}
          to={to}
          aria-current={pathname === to ? 'page' : undefined}
          className={cn(
            '-mb-px flex h-11 items-center gap-2 border-b-2 px-4 text-sm font-semibold',
            pathname === to
              ? 'border-primary text-foreground'
              : 'border-transparent text-muted-foreground hover:text-foreground',
          )}
        >
          {label}
          {to.endsWith('galeria') && (
            <>
              <CountBadge count={pending} label="para revisar" />
              <CountBadge count={reports} label="denúncias" alert />
            </>
          )}
        </Link>
      ))}
    </nav>
  );
}
