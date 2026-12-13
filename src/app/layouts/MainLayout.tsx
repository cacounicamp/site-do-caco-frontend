import { Outlet } from 'react-router-dom';
import { PageSuspense } from '@/app/components/PageSuspense';
import { Header } from '@/shared/components/Header';
import { Footer } from '@/shared/components/Footer';

export function MainLayout() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 pt-16">
        <PageSuspense>
          <Outlet />
        </PageSuspense>
      </main>
      <Footer />
    </div>
  );
}
