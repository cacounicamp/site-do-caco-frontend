import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BannerCarousel } from '@/features/banners';
import { NewsCard } from '@/features/news';
import { WarningAlert } from '@/features/warnings';
import { ArtPlaceholder } from '@/shared/components/ArtPlaceholder';
import { LoadError } from '@/shared/components/LoadError';
import { Spinner } from '@/shared/components/Spinner';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { UpcomingEvents } from '../components/UpcomingEvents';
import { NavButtons } from '../components/NavButtons';
import { useDashboard } from '../hooks/useHome';

export function HomePage() {
  const { data, error, isPending, refetch } = useDashboard();
  // Fechar um aviso vale só até a página ser recarregada
  const [dismissed, setDismissed] = useState<string[]>([]);
  usePageTitle('Início');

  if (isPending) {
    return <Spinner className="min-h-[60vh]" />;
  }

  if (!data) {
    return <LoadError className="min-h-[60vh] justify-center" message={error.message} onRetry={refetch} />;
  }

  const warnings = data.warnings.filter((warning) => !dismissed.includes(warning.id));

  return (
    <div className="container flex flex-col gap-8 py-6">
      {/* Com `gap`, e não `space-y`, o título invisível não abre um vão no topo */}
      <h1 className="sr-only">Site do CACo</h1>

      {warnings.length > 0 && (
        <div className="space-y-3">
          {warnings.map((warning) => (
            <WarningAlert key={warning.id} warning={warning} onDismiss={(id) => setDismissed((ids) => [...ids, id])} />
          ))}
        </div>
      )}

      {/* No celular a agenda vem antes do banner */}
      <div className="grid items-start gap-4 lg:grid-cols-3">
        <UpcomingEvents className="lg:order-2" />
        <div className="lg:order-1 lg:col-span-2">
          <BannerCarousel banners={data.banners} />
        </div>
      </div>

      <NavButtons />

      {data.latestNews.length > 0 && (
        <section aria-labelledby="noticias" className="space-y-3">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="noticias" className="text-2xl font-bold">
              Notícias
            </h2>
            <Link to="/noticias" className="text-sm text-primary hover:underline">
              Todas as notícias
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {data.latestNews.slice(0, 4).map((article) => (
              <NewsCard key={article.id} article={article} />
            ))}
          </div>
        </section>
      )}

      <ArtPlaceholder className="mx-auto aspect-[16/6] w-full max-w-3xl" />
    </div>
  );
}
