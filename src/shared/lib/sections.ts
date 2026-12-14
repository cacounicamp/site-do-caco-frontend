/** As seções do site, na ordem em que os menus as mostram. Cada menu escolhe as suas cores. */
import { Archive, Calendar, GraduationCap, MessageSquare, Newspaper, ShoppingBag } from 'lucide-react';

export const SITE_SECTIONS = [
  { to: '/noticias', label: 'Notícias', icon: Newspaper, underConstruction: false },
  { to: '/calendario', label: 'Calendário', icon: Calendar, underConstruction: false },
  { to: '/provas', label: 'Banco de Provas', icon: GraduationCap, underConstruction: false },
  { to: '/loja', label: 'Loja', icon: ShoppingBag, underConstruction: true },
  { to: '/espaco-de-fala', label: 'Espaço de Fala', icon: MessageSquare, underConstruction: true },
  { to: '/gaveta', label: 'Gaveta do CACo', icon: Archive, underConstruction: true },
] as const;

export type SectionPath = (typeof SITE_SECTIONS)[number]['to'];

/** A cor de cada seção, do arco-íris. `active` marca a seção atual nos menus. */
export const SECTION_STYLES: Record<SectionPath | '/album', { fill: string; hover: string }> = {
  '/noticias': {
    fill: 'bg-rainbow-rose-fill text-rainbow-rose-ink',
    hover: 'hover:bg-rainbow-rose-fill hover:text-rainbow-rose-ink',
  },
  '/calendario': {
    fill: 'bg-rainbow-green-fill text-rainbow-green-ink',
    hover: 'hover:bg-rainbow-green-fill hover:text-rainbow-green-ink',
  },
  '/provas': {
    fill: 'bg-rainbow-blue-fill text-rainbow-blue-ink',
    hover: 'hover:bg-rainbow-blue-fill hover:text-rainbow-blue-ink',
  },
  '/loja': {
    fill: 'bg-rainbow-purple-fill text-rainbow-purple-ink',
    hover: 'hover:bg-rainbow-purple-fill hover:text-rainbow-purple-ink',
  },
  '/espaco-de-fala': {
    fill: 'bg-rainbow-pink-fill text-rainbow-pink-ink',
    hover: 'hover:bg-rainbow-pink-fill hover:text-rainbow-pink-ink',
  },
  '/gaveta': {
    fill: 'bg-rainbow-orange-fill text-rainbow-orange-ink',
    hover: 'hover:bg-rainbow-orange-fill hover:text-rainbow-orange-ink',
  },
  '/album': {
    fill: 'bg-rainbow-yellow-fill text-rainbow-yellow-ink',
    hover: 'hover:bg-rainbow-yellow-fill hover:text-rainbow-yellow-ink',
  },
};
