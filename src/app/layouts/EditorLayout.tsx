import { FileText } from 'lucide-react';
import { PanelLayout } from '@/app/layouts/PanelLayout';

const navItems = [{ to: '/editor', label: 'Notícias', icon: FileText }];

export function EditorLayout() {
  return <PanelLayout title="Painel de Editor" items={navItems} />;
}
