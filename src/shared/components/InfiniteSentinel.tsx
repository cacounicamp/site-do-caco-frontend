import { useEffect, useRef } from 'react';
import { Button } from '@/shared/ui/button';
import { Spinner } from './Spinner';

interface InfiniteSentinelProps {
  hasMore: boolean;
  loading: boolean;
  /** A última busca falhou: para de tentar sozinho e oferece um botão. */
  failed?: boolean;
  onLoadMore: () => unknown;
}

/** Fica no fim de uma lista e pede o próximo trecho quando chega perto da tela. */
export function InfiniteSentinel({ hasMore, loading, failed = false, onLoadMore }: InfiniteSentinelProps) {
  const ref = useRef<HTMLDivElement>(null);
  const watching = hasMore && !loading && !failed;

  useEffect(() => {
    if (!watching || !ref.current) return undefined;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && onLoadMore(), {
      rootMargin: '200px 0px',
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [watching, onLoadMore]);

  if (!hasMore) return null;

  return (
    <div ref={ref} className="flex min-h-8 justify-center">
      {loading && <Spinner className="p-4" />}
      {failed && (
        <Button type="button" variant="outline" onClick={() => onLoadMore()}>
          Tentar novamente
        </Button>
      )}
    </div>
  );
}
