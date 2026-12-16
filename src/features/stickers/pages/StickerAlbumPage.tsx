import { Link } from 'react-router-dom';
import { Gift } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Spinner } from '@/shared/components/Spinner';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { StickerGrid } from '../components/StickerGrid';
import { useMyStickers, useStickerCatalog } from '../hooks/useStickers';
import { LoadError } from '@/shared/components/LoadError';

function Collection() {
  const catalog = useStickerCatalog();
  const mine = useMyStickers();
  const error = (!catalog.data && catalog.error) || (!mine.data && mine.error);

  if (error) {
    return <LoadError message={error.message} onRetry={() => Promise.all([catalog.refetch(), mine.refetch()])} />;
  }
  if (!catalog.data || !mine.data) return <Spinner className="py-12" />;

  const owned = new Map(mine.data.map((item) => [item.sticker.id, item]));
  return (
    <>
      <p className="mb-4 text-sm text-muted-foreground">
        {owned.size} de {catalog.data.length} figurinhas
      </p>
      <StickerGrid entries={catalog.data.map((sticker) => ({ sticker, owned: owned.get(sticker.id) }))} />
    </>
  );
}

export function StickerAlbumPage() {
  usePageTitle('Álbum de Figurinhas');

  return (
    <div className="container space-y-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Álbum de figurinhas</h1>
        <Button asChild className="max-md:h-11 max-sm:w-full">
          <Link to="/figurinhas/resgatar">
            <Gift /> Resgatar figurinha
          </Link>
        </Button>
      </div>

      <section>
        <h2 className="mb-1 text-xl font-bold">Minha coleção</h2>
        <Collection />
      </section>
    </div>
  );
}
