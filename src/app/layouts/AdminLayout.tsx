import { Calendar, FileText, GraduationCap, House, Image, MapPin, MessageCircle, ShieldAlert } from 'lucide-react';
import { PanelLayout, type PanelNavItem } from '@/app/layouts/PanelLayout';
import { usePendingGalleryCount, useGalleryReportCount } from '@/features/events';
import { usePendingReportCount, usePendingSubmissionCount } from '@/features/exams';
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
  const { data: submissions = 0 } = usePendingSubmissionCount();
  const { data: examReports = 0 } = usePendingReportCount();
  const counts: Record<string, Partial<PanelNavItem>> = {
    '/admin/eventos': { badge: pending, alerts: reports },
    '/admin/provas': { badge: submissions, alerts: examReports },
  };
  const base = baseNavItems.map((item) => ({ ...item, ...counts[item.to] }));
  const items = isSuperAdmin(user?.role) ? [...base, superAdminNavItem] : base;

  return <PanelLayout title="Painel Admin" items={items} showLogo />;
}
