import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Menu, X, type LucideIcon } from 'lucide-react';
import { PageSuspense } from '@/app/components/PageSuspense';
import { cn } from '@/shared/lib/utils';
import logo from '@/assets/logo.svg';
import { Tooltip } from '@/shared/ui/tooltip';
import { CountBadge } from '@/shared/ui/count-badge';

export interface PanelNavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  /** Área restrita: fica separada das demais e em destaque. */
  restricted?: boolean;
  /** Quantas coisas esperam atenção ali. Zero não aparece. */
  badge?: number;
  /** Quantos problemas esperam atenção ali, em vermelho. Zero não aparece. */
  alerts?: number;
}

/** Logo do site: leva de volta para fora do painel. */
function LogoLink() {
  return (
    <Tooltip content="Voltar ao site">
      <Link to="/" aria-label="Voltar ao site" className="shrink-0 hover:opacity-80">
        <img src={logo} alt="" className="h-8 w-auto" />
      </Link>
    </Tooltip>
  );
}

function PanelNav({ items, onNavigate }: { items: PanelNavItem[]; onNavigate?: () => void }) {
  const { pathname } = useLocation();
  // Os formulários têm endereço abaixo do item: vale o item de caminho mais longo que combina
  const [current] = items
    .filter(({ to }) => pathname === to || pathname.startsWith(`${to}/`))
    .sort((a, b) => b.to.length - a.to.length);

  return items.map(({ to, label, icon: Icon, restricted, badge = 0, alerts = 0 }) => (
    <div key={to}>
      {restricted && <div className="my-2 border-t border-dashed border-border/60" />}
      <Link
        to={to}
        onClick={onNavigate}
        className={cn(
          'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium',
          to === current?.to
            ? 'bg-rainbow-green-fill text-rainbow-green-ink'
            : restricted
              ? 'text-destructive hover:bg-destructive/10'
              : 'hover:bg-muted',
        )}
      >
        <Icon className="h-4 w-4" />
        {label}
        {badge + alerts > 0 && (
          <span className="ml-auto flex gap-1">
            <CountBadge count={badge} label="para revisar" />
            <CountBadge count={alerts} label="denúncias" alert />
          </span>
        )}
      </Link>
    </div>
  ));
}

interface PanelLayoutProps {
  title: string;
  items: PanelNavItem[];
  /** Mostra o logo que leva de volta ao site. */
  showLogo?: boolean;
}

/** Os painéis: menu lateral no desktop, gaveta no celular e a página ao lado. */
export function PanelLayout({ title, items, showLogo = false }: PanelLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const closeMenu = () => setMobileMenuOpen(false);

  const heading = (
    <>
      {showLogo && <LogoLink />}
      <h2 className="text-lg font-bold">{title}</h2>
    </>
  );

  return (
    <div className="flex min-h-screen bg-muted/20">
      {/* Sidebar Desktop */}
      <aside className="hidden md:block w-64 border-r bg-background">
        <div className="flex items-center gap-3 p-6">{heading}</div>
        <nav className="space-y-1 px-3">
          <PanelNav items={items} />
        </nav>
      </aside>

      {/* Mobile Menu Overlay */}
      <div
        aria-hidden
        className={cn(
          'fixed inset-0 z-40 bg-black/50 motion-safe:transition-[opacity,visibility] motion-safe:duration-200 md:hidden',
          mobileMenuOpen ? 'visible opacity-100' : 'invisible opacity-0',
        )}
        onClick={closeMenu}
      />

      {/* Sidebar Mobile */}
      <aside
        className={cn(
          'fixed top-0 left-0 h-full w-64 bg-background z-50 transform md:hidden',
          'motion-safe:transition-[transform,visibility] motion-safe:duration-300 motion-safe:ease-out',
          mobileMenuOpen ? 'visible translate-x-0' : 'invisible -translate-x-full',
        )}
      >
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">{heading}</div>
          <button type="button" onClick={closeMenu} aria-label="Fechar menu" className="rounded-lg p-2 hover:bg-muted">
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="space-y-1 px-3 py-4">
          <PanelNav items={items} onNavigate={closeMenu} />
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 w-full">
        {/* Mobile Header */}
        <div className="md:hidden sticky top-0 z-30 bg-background border-b px-4 py-3 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Abrir menu"
            className="rounded-lg p-2 hover:bg-muted"
          >
            <Menu className="h-5 w-5" />
          </button>
          {heading}
        </div>

        <div className="p-4 md:p-8">
          <PageSuspense>
            <Outlet />
          </PageSuspense>
        </div>
      </main>
    </div>
  );
}
