import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/shared/lib/utils';
import { usePendingCount } from '../../hooks/useGallery';

const TABS = [
  { to: '/admin/eventos', label: 'Eventos' },
  { to: '/admin/eventos/galeria', label: 'Galeria' },
];

/** As duas telas da seção de eventos do painel. São endereços, então as abas são links. */
export function EventsAdminTabs() {
  const { pathname } = useLocation();
  const { data: pending = 0 } = usePendingCount();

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
          {to.endsWith('galeria') && pending > 0 && (
            <span className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-bold leading-none text-primary-foreground">
              {pending}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}
