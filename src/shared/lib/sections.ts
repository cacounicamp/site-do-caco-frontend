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
