import { Outlet } from 'react-router-dom';
import { PageSuspense } from '@/app/components/PageSuspense';
import { Header } from '@/app/components/site/Header';
import { Footer } from '@/app/components/site/Footer';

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
