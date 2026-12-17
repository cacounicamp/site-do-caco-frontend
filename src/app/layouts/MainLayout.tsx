import { Outlet } from 'react-router-dom';
import { PageSuspense } from '@/app/components/PageSuspense';
import { Header } from '@/app/components/site/Header';
import { Footer } from '@/app/components/site/Footer';

export function MainLayout() {
  return (
    <div className="bg-brejo flex min-h-screen flex-col">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[60] focus:rounded-md focus:bg-card focus:px-3 focus:py-2 focus:font-semibold"
      >
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo" tabIndex={-1} className="min-h-[80svh] flex-1 pt-16 outline-none">
        <PageSuspense>
          <Outlet />
        </PageSuspense>
      </main>
      <Footer />
    </div>
  );
}
