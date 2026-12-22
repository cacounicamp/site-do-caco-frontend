import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Construction, ExternalLink, Github, Home, Menu, Sticker } from 'lucide-react';
import { site } from '@/config/site';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/shared/ui/sheet';
import { SECTION_STYLES, SITE_SECTIONS } from '@/shared/lib/sections';

const navigationItems = [
  { to: '/', label: 'Início', icon: Home, underConstruction: false, fill: 'bg-muted', hover: 'hover:bg-muted' },
  ...SITE_SECTIONS.map((section) => ({ ...section, ...SECTION_STYLES[section.to] })),
  { to: '/album', label: 'Álbum de figurinhas', icon: Sticker, underConstruction: false, ...SECTION_STYLES['/album'] },
];

export function NavigationMenu() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  // Página de dentro (um informe, um evento) marca a seção dela
  const path = pathname === '/eventos' || pathname.startsWith('/eventos/') ? '/calendario' : pathname;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="shrink-0" aria-label="Abrir menu">
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[280px] sm:w-[320px]">
        <SheetHeader>
          <SheetTitle className="text-left">Navegação</SheetTitle>
        </SheetHeader>
        <nav className="mt-6 flex flex-col gap-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const current = item.to === '/' ? path === '/' : path === item.to || path.startsWith(`${item.to}/`);
            return (
              <Button
                key={item.to}
                variant="ghost"
                asChild
                className={cn('h-auto justify-start px-4 py-3', item.hover, current && item.fill)}
                onClick={() => setOpen(false)}
              >
                <Link
                  to={item.to}
                  aria-current={current ? 'page' : undefined}
                  className="flex w-full items-center gap-3"
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  <span className="flex-1 text-base">{item.label}</span>
                  {item.underConstruction && <Construction className="h-4 w-4 shrink-0" aria-label="Em construção" />}
                </Link>
              </Button>
            );
          })}
        </nav>
        <a
          href={site.github.frontend}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex items-center gap-3 border-t px-4 pt-5 text-sm text-muted-foreground hover:text-foreground"
        >
          <Github className="h-4 w-4 shrink-0" />
          Contribua no GitHub
          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden />
          <span className="sr-only">(abre em nova aba)</span>
        </a>
      </SheetContent>
    </Sheet>
  );
}
