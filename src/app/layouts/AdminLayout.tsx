import { Calendar, FileText, GraduationCap, House, Image, MapPin, MessageCircle, ShieldAlert } from 'lucide-react';
import { PanelLayout, type PanelNavItem } from '@/app/layouts/PanelLayout';
import { usePendingGalleryCount, useGalleryReportCount } from '@/features/events';
import { useAuth } from '@/shared/hooks/useAuth';
import { isSuperAdmin } from '@/shared/lib/roles';

const baseNavItems: PanelNavItem[] = [
  { to: '/admin', label: 'Início', icon: House },
  { to: '/admin/informes', label: 'Informes', icon: FileText },
  { to: '/admin/eventos', label: 'Eventos', icon: Calendar },
  { to: '/admin/locais', label: 'Locais', icon: MapPin },
  { to: '/admin/provas', label: 'Banco de Provas', icon: GraduationCap },
  { to: '/admin/grupos-whatsapp', label: 'Grupos de WhatsApp', icon: MessageCircle },
  { to: '/admin/figurinhas', label: 'Figurinhas', icon: Image },
];

const superAdminNavItem: PanelNavItem = {
  to: '/admin/super-admin',
  label: 'Gerenciar usuáries',
  icon: ShieldAlert,
  restricted: true,
};

export function AdminLayout() {
  const { user } = useAuth();
  const { data: pending = 0 } = usePendingGalleryCount();
  const { data: reports = 0 } = useGalleryReportCount();
  const base = baseNavItems.map((item) =>
    item.to === '/admin/eventos' ? { ...item, badge: pending, alerts: reports } : item,
  );
  const items = isSuperAdmin(user?.role) ? [...base, superAdminNavItem] : base;

  return <PanelLayout title="Painel Admin" items={items} showLogo />;
}
