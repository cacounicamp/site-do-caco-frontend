import { useState, type ReactNode, type TouchEvent } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { IconButton } from '@/shared/ui/icon-button';
import { ArtPlaceholder } from '@/shared/components/ArtPlaceholder';
import { cn } from '@/shared/lib/utils';
import type { BannerSummary } from '../api/bannersApi';

// Distância mínima (em px) para o arrasto do dedo trocar de banner
const MIN_SWIPE = 50;
const ARROW =
  'absolute top-1/2 hidden -translate-y-1/2 bg-black/40 text-white hover:bg-black/70 hover:text-white sm:flex';

/** O banner inteiro leva ao destino: link do próprio site na mesma aba, de fora em outra. */
function BannerLink({ to, className, children }: { to: string; className: string; children: ReactNode }) {
  if (!to) return <div className={className}>{children}</div>;
  if (/^https?:\/\//i.test(to)) {
    return (
      <a href={to} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link to={to.startsWith('/') ? to : `/${to}`} className={className}>
      {children}
    </Link>
  );
}

/** Banners em 16:9, sem cortar a arte. Só trocam quando a pessoa pede. */
export function BannerCarousel({ banners = [] }: { banners?: BannerSummary[] }) {
  const [position, setPosition] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);

  if (banners.length === 0) return <ArtPlaceholder className="aspect-video w-full" />;

  // A lista pode encolher depois de atualizada
  const current = position % banners.length;
  const step = (delta: number) => setPosition((current + delta + banners.length) % banners.length);

  const onTouchEnd = (event: TouchEvent) => {
    if (touchStart === null) return;
    const distance = touchStart - event.changedTouches[0].clientX;
    if (Math.abs(distance) > MIN_SWIPE) step(distance > 0 ? 1 : -1);
    setTouchStart(null);
  };

  return (
    <div
      className="relative aspect-video w-full touch-pan-y overflow-hidden rounded-xl bg-muted"
      onTouchStart={(event) => setTouchStart(event.touches[0].clientX)}
      onTouchEnd={onTouchEnd}
    >
      {banners.map((banner, index) => (
        <BannerLink
          key={banner.id}
          to={banner.targetLink}
          className={cn('absolute inset-0 focus-visible:-outline-offset-2', index !== current && 'invisible')}
        >
          <img src={banner.imageUrl ?? undefined} alt={banner.title} className="h-full w-full object-contain" />
        </BannerLink>
      ))}

      {banners.length > 1 && (
        <>
          <IconButton label="Banner anterior" className={cn(ARROW, 'left-3')} onClick={() => step(-1)}>
            <ChevronLeft />
          </IconButton>
          <IconButton label="Próximo banner" className={cn(ARROW, 'right-3')} onClick={() => step(1)}>
            <ChevronRight />
          </IconButton>

          <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 rounded-full bg-black/40 px-1">
            {banners.map((banner, index) => (
              <button
                key={banner.id}
                type="button"
                className="p-1.5"
                onClick={() => setPosition(index)}
                aria-label={`Ir para o banner ${index + 1}`}
                aria-current={index === current}
              >
                <span
                  className={cn('block h-1.5 rounded-full', index === current ? 'w-6 bg-white' : 'w-1.5 bg-white/60')}
                />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
