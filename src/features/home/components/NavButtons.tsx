import { Link } from 'react-router-dom';
import { Construction } from 'lucide-react';
import { SECTION_STYLES, SITE_SECTIONS } from '@/shared/lib/sections';
import { cn } from '@/shared/lib/utils';

export function NavButtons() {
  return (
    <nav aria-label="Seções" className="flex flex-wrap justify-center gap-3">
      {SITE_SECTIONS.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.to}
            to={item.to}
            className={cn(
              'flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ring-inset hover:ring-2 hover:ring-current',
              SECTION_STYLES[item.to].fill,
            )}
          >
            <Icon className="h-4 w-4" />
            {item.to === '/provas' ? 'Provas' : item.label}
            {item.underConstruction && <Construction className="h-3.5 w-3.5" aria-label="Em construção" />}
          </Link>
        );
      })}
    </nav>
  );
}
