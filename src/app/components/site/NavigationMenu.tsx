import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Home, Menu } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/shared/ui/sheet';
import { Badge } from '@/shared/ui/badge';
import { SITE_SECTIONS, type SectionPath } from '@/shared/lib/sections';

const SECTION_COLORS: Record<SectionPath, string> = {
  '/noticias': 'hover:bg-red-100 hover:text-red-900 dark:hover:bg-red-900 dark:hover:text-red-100',
  '/calendario': 'hover:bg-green-100 hover:text-green-900 dark:hover:bg-green-900 dark:hover:text-green-100',
  '/provas': 'hover:bg-blue-100 hover:text-blue-900 dark:hover:bg-blue-900 dark:hover:text-blue-100',
  '/loja': 'hover:bg-purple-100 hover:text-purple-900 dark:hover:bg-purple-900 dark:hover:text-purple-100',
  '/espaco-de-fala': 'hover:bg-pink-100 hover:text-pink-900 dark:hover:bg-pink-900 dark:hover:text-pink-100',
  '/gaveta': 'hover:bg-orange-100 hover:text-orange-900 dark:hover:bg-orange-900 dark:hover:text-orange-100',
};

const navigationItems = [
  { to: '/', label: 'Início', icon: Home, color: 'hover:bg-gray-100 dark:hover:bg-gray-800', underConstruction: false },
  ...SITE_SECTIONS.map((section) => ({ ...section, color: SECTION_COLORS[section.to] })),
];

export function NavigationMenu() {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="shrink-0">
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
            return (
              <Button
                key={item.to}
                variant="ghost"
                asChild
                className={`justify-start h-auto py-3 px-4 ${item.color}`}
                onClick={() => setOpen(false)}
              >
                <Link to={item.to} className="flex items-center gap-3 w-full">
                  <Icon className="h-5 w-5 shrink-0" />
                  <span className="text-base flex-1">{item.label}</span>
                  {item.underConstruction && (
                    <Badge
                      variant="outline"
                      className="text-xs shrink-0 border-orange-500 text-orange-500 dark:border-orange-400 dark:text-orange-400"
                    >
                      🚧
                    </Badge>
                  )}
                </Link>
              </Button>
            );
          })}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
