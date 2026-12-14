import { BulletinManagement } from '../components/BulletinManagement';

export function AdminBulletinsPage() {
  return <BulletinManagement scope="admin" title="Gerenciar informes" emptyMessage="Nenhum informe criado ainda" />;
}
