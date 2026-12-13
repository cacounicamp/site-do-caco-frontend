import { useState } from 'react';
import { Gift } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { Spinner } from '@/shared/components/Spinner';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { ClaimCodeForm } from '../components/ClaimCodeForm';
import { StickerGrid } from '../components/StickerGrid';
import { useClaimSticker, useMyStickers, useStickerCatalog } from '../hooks/useStickers';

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
    return (
      <div className="space-y-3 py-12 text-center">
        <p role="alert" className="text-destructive">
          Erro ao carregar o álbum: {error.message}
        </p>
        <Button variant="outline" onClick={() => Promise.all([catalog.refetch(), mine.refetch()])}>
          Tentar novamente
        </Button>
      </div>
    );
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
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div>
        <h1 className="text-4xl font-bold mb-2">Álbum de Figurinhas</h1>
        <p className="text-muted-foreground">Colecione figurinhas participando dos eventos do CACo</p>
      </div>

      <RedeemCard />

      <section>
        <h2 className="text-2xl font-bold mb-2">Minha Coleção</h2>
        <Collection />
      </section>
    </div>
  );
}
