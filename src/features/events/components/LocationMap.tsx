import { useState } from 'react';
import { ChevronDown, ExternalLink, MapPin } from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import { isMapEmbedUrl } from '../utils/maps';

export function MapFrame({ url, name, className }: { url: string; name: string; className?: string }) {
  return (
    <iframe
      title={`Mapa: ${name}`}
      src={url}
      loading="lazy"
      allowFullScreen
      referrerPolicy="no-referrer-when-downgrade"
      className={cn('h-[240px] w-full rounded-lg border bg-muted', className)}
    />
  );
}

/**
 * "Ver mapa" que abre o mapa ali mesmo: o link de incorporar só funciona num iframe.
 * Locais antigos, com um link comum, continuam abrindo em outra aba.
 */
export function LocationMap({ url, name, className }: { url: string; name: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const style = 'inline-flex min-h-8 items-center gap-1 text-sm text-primary hover:underline';

  if (!isMapEmbedUrl(url)) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className={cn(style, className)}>
        Ver mapa <ExternalLink className="h-3 w-3" />
      </a>
    );
  }

  return (
    <div className={className}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={style}>
        <MapPin className="h-4 w-4" />
        {open ? 'Esconder mapa' : 'Ver mapa'}
        <ChevronDown className={cn('h-4 w-4', open && 'rotate-180')} />
      </button>
      {open && <MapFrame url={url} name={name} className="mt-2 h-[200px]" />}
    </div>
  );
}
