import { Calendar, FileText, GraduationCap, House, Image, MapPin, MessageCircle, ShieldAlert } from 'lucide-react';
import { PanelLayout, type PanelNavItem } from '@/app/layouts/PanelLayout';
import { useAuth } from '@/shared/hooks/useAuth';
import { isSuperAdmin } from '@/shared/lib/roles';

const baseNavItems: PanelNavItem[] = [
  { to: '/admin', label: 'Início', icon: House },
  { to: '/admin/noticias', label: 'Notícias', icon: FileText },
  { to: '/admin/eventos', label: 'Eventos', icon: Calendar },
  { to: '/admin/locais', label: 'Locais', icon: MapPin },
  { to: '/admin/provas', label: 'Banco de Provas', icon: GraduationCap },
  { to: '/admin/grupos-whatsapp', label: 'Grupos de WhatsApp', icon: MessageCircle },
  { to: '/admin/figurinhas', label: 'Figurinhas', icon: Image },
];

const superAdminNavItem: PanelNavItem = {
  to: '/admin/super-admin',
  label: 'Gerenciar Usuários',
  icon: ShieldAlert,
  restricted: true,
};

export function AdminLayout() {
  const { user } = useAuth();
  const items = isSuperAdmin(user?.role) ? [...baseNavItems, superAdminNavItem] : baseNavItems;

  return <PanelLayout title="Painel Admin" items={items} showLogo />;
}
