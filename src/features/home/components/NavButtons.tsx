import { Link } from 'react-router-dom';
import { Badge } from '@/shared/ui/badge';
import { SITE_SECTIONS, type SectionPath } from '@/shared/lib/sections';

const SECTION_COLORS: Record<SectionPath, string> = {
  '/noticias': 'bg-red-300 hover:bg-red-400 text-red-900',
  '/calendario': 'bg-green-300 hover:bg-green-400 text-green-900',
  '/provas': 'bg-blue-300 hover:bg-blue-400 text-blue-900',
  '/loja': 'bg-purple-300 hover:bg-purple-400 text-purple-900',
  '/espaco-de-fala': 'bg-pink-300 hover:bg-pink-400 text-pink-900',
  '/gaveta': 'bg-orange-300 hover:bg-orange-400 text-orange-900',
};

export function NavButtons() {
  return (
    <div className="flex flex-wrap gap-3 justify-center">
      {SITE_SECTIONS.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.to}
            to={item.to}
            className={`${SECTION_COLORS[item.to]} rounded-full px-4 py-2 flex items-center gap-2 transition-all duration-200 hover:scale-105 hover:shadow-lg relative`}
          >
            <Icon className="h-4 w-4" />
            <span className="font-semibold text-sm">{item.to === '/provas' ? 'Provas' : item.label}</span>
            {item.underConstruction && (
              <Badge variant="secondary" className="text-xs px-1.5 py-0 h-5 bg-white/90 text-gray-700 border-gray-300">
                🚧
              </Badge>
            )}
          </Link>
        );
      })}
    </div>
  );
}
