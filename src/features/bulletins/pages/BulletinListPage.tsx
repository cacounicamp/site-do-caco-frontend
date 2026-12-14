import { Loader2 } from 'lucide-react';
import { EmptyState } from '@/shared/components/EmptyState';
import { LoadError } from '@/shared/components/LoadError';
import { Spinner } from '@/shared/components/Spinner';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import { BulletinCard } from '../components/BulletinCard';
import { useBulletinFeed } from '../hooks/useBulletins';
import { groupByMonth } from '../utils/groupByMonth';

export function BulletinListPage() {
  usePageTitle('Informes');
  const { data, isPending, isFetchingNextPage, hasNextPage, fetchNextPage, error, refetch } = useBulletinFeed();
  const bulletins = data?.pages.flatMap((page) => page.content ?? []) ?? [];

  if (isPending) return <Spinner className="min-h-[60vh]" />;

  if (error && bulletins.length === 0) {
    return <LoadError className="min-h-[60vh] justify-center" message={error.message} onRetry={refetch} />;
  }

  return (
    <div className="container max-w-5xl py-6 md:py-8">
      <h1 className="mb-4 text-3xl font-bold md:mb-6">Informes</h1>

      {bulletins.length === 0 ? (
        <EmptyState title="Nenhum informe por enquanto">Em breve tem novidade.</EmptyState>
      ) : (
        <>
          <div className="space-y-6 md:space-y-10">
            {groupByMonth(bulletins).map(({ key, month, year, articles }) => (
              <section key={key} className="md:grid md:grid-cols-[9rem_1fr] md:gap-8">
                {/* No celular, uma linha antes das folhas; no computador, na margem */}
                <h2 className="mb-3 flex items-baseline gap-2 self-start font-display font-bold text-muted-foreground md:sticky md:top-24 md:mb-0 md:flex-col md:items-end md:gap-0">
                  <span className="text-lg capitalize md:text-xl">{month}</span>
                  <span className="text-sm font-normal">{year}</span>
                  <span aria-hidden className="flex-1 self-center border-t md:hidden" />
                </h2>
                <div className="grid gap-3 md:grid-cols-2 md:gap-4">
                  {articles.map((article) => (
                    // O primeiro de todos é o mais recente
                    <div key={article.id} className={cn(article.id === bulletins[0].id && 'md:col-span-2')}>
                      <BulletinCard article={article} lead={article.id === bulletins[0].id} />
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>

          {hasNextPage && (
            <div className="mt-8 flex justify-center">
              <Button variant="outline" onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
                {isFetchingNextPage && <Loader2 className="animate-spin" />}
                Carregar mais
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
