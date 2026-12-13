import { BannersManager } from '@/features/banners';
import { WarningsManager } from '@/features/warnings';
import { usePageTitle } from '@/shared/hooks/usePageTitle';

/** Painel inicial do admin: junta seções de features diferentes, por isso mora em `app`. */
export function AdminDashboardPage() {
  usePageTitle('Dashboard');

  return (
    <div className="space-y-4 md:space-y-6">
      <h1 className="text-2xl md:text-3xl font-bold">Dashboard Admin</h1>
      <BannersManager />
      <WarningsManager />
    </div>
  );
}
