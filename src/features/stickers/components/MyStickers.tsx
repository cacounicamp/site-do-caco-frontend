import { Spinner } from '@/shared/components/Spinner';
import { useMyStickers } from '../hooks/useStickers';
import { StickerGrid } from './StickerGrid';

/** Só as figurinhas já conquistadas. */
export function MyStickers() {
  const { data, error } = useMyStickers();

  if (error && !data)
    return (
      <p role="alert" className="text-center py-12 text-destructive">
        {error.message}
      </p>
    );
  if (!data) return <Spinner className="py-12" />;
  if (data.length === 0) {
    return (
      <p className="text-center py-12 text-muted-foreground">
        Você ainda não tem figurinhas. Participe dos eventos para conseguir suas primeiras!
      </p>
    );
  }

  return <StickerGrid entries={data.map((owned) => ({ sticker: owned.sticker, owned }))} />;
}
