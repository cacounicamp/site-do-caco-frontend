import { useState } from 'react';
import { Newspaper } from 'lucide-react';
import { BannerCarousel } from '@/features/banners';
import { useEventTimeline } from '@/features/events';
import { NewsCard } from '@/features/news';
import { WarningAlert } from '@/features/warnings';
import { Button } from '@/shared/ui/button';
import { Spinner } from '@/shared/components/Spinner';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { HomeCarousel } from '../components/HomeCarousel';
import { HomeEventsSection } from '../components/HomeEventsSection';
import { NavButtons } from '../components/NavButtons';
import { useDashboard } from '../hooks/useHome';

const EVENTS_PAGE_SIZE = 6;

export function HomePage() {
  const { data, error, isPending, refetch } = useDashboard();
  const upcoming = useEventTimeline('upcoming', EVENTS_PAGE_SIZE);
  const past = useEventTimeline('past', EVENTS_PAGE_SIZE);
  // Fechar um aviso vale só até a página ser recarregada
  const [dismissed, setDismissed] = useState<string[]>([]);
  usePageTitle('Início');

  if (isPending) {
    return <Spinner className="min-h-[60vh]" />;
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 min-h-[60vh] text-center px-4">
        <h2 className="text-2xl font-bold text-destructive">Erro</h2>
        <p className="text-muted-foreground">{error.message}</p>
        <Button variant="outline" onClick={() => refetch()}>
          Tentar novamente
        </Button>
      </div>
    );
  }

  const warnings = data.warnings.filter((warning) => !dismissed.includes(warning.id));

  return (
    <div className="space-y-8">
      {/* Sem margem lateral no mobile */}
      <div className="md:container md:mx-auto md:px-4 md:pt-8">
        <BannerCarousel banners={data.banners} />
      </div>

      <div className="container mx-auto px-4 pb-8 space-y-8">
        {warnings.length > 0 && (
          <div className="space-y-3">
            {warnings.map((warning) => (
              <WarningAlert
                key={warning.id}
                warning={warning}
                onDismiss={(id) => setDismissed((ids) => [...ids, id])}
              />
            ))}
          </div>
        )}

        <NavButtons />

        <HomeCarousel
          items={data.latestNews}
          renderItem={(article) => <NewsCard article={article} />}
          title="Últimas Notícias"
          icon={<Newspaper className="h-6 w-6" />}
        />

        <HomeEventsSection upcoming={upcoming} past={past} />

        {/* Arte decorativa */}
        <div className="flex items-center justify-center py-12">
          <div className="w-full max-w-3xl aspect-video rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center border-2 border-dashed border-primary/30">
            <div className="text-center text-muted-foreground">
              <p className="text-lg font-medium">Arte decorativa</p>
              <p className="text-sm mt-2">Espaço reservado para ilustração</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
