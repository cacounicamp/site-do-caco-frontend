import { Loader2 } from 'lucide-react';
import { EmptyState } from '@/shared/components/EmptyState';
import { LoadError } from '@/shared/components/LoadError';
import { Spinner } from '@/shared/components/Spinner';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { Button } from '@/shared/ui/button';
import { NewsCard } from '../components/NewsCard';
import { useNewsFeed } from '../hooks/useNews';

export function NewsListPage() {
  usePageTitle('Notícias');
  const { data, isPending, isFetchingNextPage, hasNextPage, fetchNextPage, error, refetch } = useNewsFeed();
  const news = data?.pages.flatMap((page) => page.content ?? []) ?? [];

  if (isPending) return <Spinner className="min-h-[60vh]" />;

  if (error && news.length === 0) {
    return <LoadError className="min-h-[60vh] justify-center" message={error.message} onRetry={refetch} />;
  }

  return (
    <div className="container py-8">
      <h1 className="mb-6 text-3xl font-bold">Notícias</h1>

      {news.length === 0 ? (
        <EmptyState title="Nenhuma notícia por enquanto">Em breve tem novidade.</EmptyState>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {news.map((article) => (
              <NewsCard key={article.id} article={article} />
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
