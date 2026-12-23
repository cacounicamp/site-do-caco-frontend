import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BannerCarousel } from '@/features/banners';
import { BulletinCard } from '@/features/bulletins';
import { PastEvents } from '@/features/events';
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

  // No celular o banner encosta no cabeçalho
  return (
    <div className="container flex flex-col gap-8 py-6 max-md:pt-0">
      {/* Com `gap`, e não `space-y`, o título invisível não abre um vão no topo */}
      <h1 className="sr-only">Site do CACo</h1>

      {warnings.length > 0 && (
        <div className="space-y-3 max-md:pt-4">
          {warnings.map((warning) => (
            <WarningAlert key={warning.id} warning={warning} onDismiss={(id) => setDismissed((ids) => [...ids, id])} />
          ))}
        </div>
      )}

      {/* No celular: banner, seções e agenda. No computador, a agenda fica ao lado do banner */}
      <div className="grid items-start gap-6 lg:grid-cols-3 lg:gap-x-4 lg:gap-y-8">
        {/* No celular o banner vai de borda a borda */}
        <div className="-mx-4 max-md:[&>div]:rounded-none md:mx-0 lg:col-span-2">
          <BannerCarousel banners={data.banners} />
        </div>
        <div className="lg:col-span-3 lg:row-start-2">
          <NavButtons />
        </div>
        <UpcomingEvents className="lg:col-start-3 lg:row-start-1" />
      </div>

      {data.latestBulletins.length > 0 && (
        <section aria-labelledby="informes" className="mx-auto w-full max-w-3xl space-y-3">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="informes" className="text-2xl font-bold">
              Informes
            </h2>
            <Link to="/informes" className="text-sm text-primary hover:underline">
              Todos os informes
            </Link>
          </div>
          <div className="space-y-6">
            {data.latestBulletins.slice(0, 4).map((article, index) => (
              <BulletinCard key={article.id} article={article} lead={index === 0} />
            ))}
          </div>
        </section>
      )}

      <PastEvents className="mx-auto w-full min-w-0 max-w-3xl" />

      <ArtPlaceholder className="mx-auto my-6 aspect-[16/6] w-[calc(100%-3rem)] max-w-2xl" />
    </div>
  );
}
