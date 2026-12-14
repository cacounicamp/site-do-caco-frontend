import { useState } from 'react';
import { Gift } from 'lucide-react';
import { Card } from '@/shared/ui/card';
import { Spinner } from '@/shared/components/Spinner';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { ClaimCodeForm } from '../components/ClaimCodeForm';
import { StickerGrid } from '../components/StickerGrid';
import { useClaimSticker, useMyStickers, useStickerCatalog } from '../hooks/useStickers';
import { LoadError } from '@/shared/components/LoadError';

function RedeemCard() {
  const [code, setCode] = useState('');
  const claim = useClaimSticker();

  return (
    <Card className="p-6 space-y-4">
      <div>
        <h2 className="font-semibold mb-1 flex items-center gap-2">
          <Gift className="h-5 w-5 text-primary" /> Resgatar Código
        </h2>
        <p className="text-sm text-muted-foreground">
          Digite o código que você ganhou em eventos para desbloquear figurinhas
        </p>
      </div>
      <ClaimCodeForm
        value={code}
        onChange={setCode}
        pending={claim.isPending}
        onSubmit={(value) => claim.mutate(value, { onSuccess: () => setCode('') })}
      />
    </Card>
  );
}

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
      <h1 className="text-3xl font-bold">Álbum de figurinhas</h1>

      <RedeemCard />

      <section>
        <h2 className="mb-1 text-xl font-bold">Minha coleção</h2>
        <Collection />
      </section>
    </div>
  );
}
