import { FileVideo } from 'lucide-react';
import { VideoPlayer } from '@/shared/components/VideoPlayer';
import { cn } from '@/shared/lib/utils';
import type { GalleryItem } from '../api/eventsApi';
import { getEmbedUrl, isVideoFile } from '../utils/media';

interface GalleryMediaProps {
  type: GalleryItem['type'];
  url: string;
  alt?: string;
  className?: string;
}

/** Mostra uma imagem, um player do YouTube/Vimeo ou um arquivo de vídeo. */
export function GalleryMedia({ type, url, alt = '', className }: GalleryMediaProps) {
  const box = cn('w-full overflow-hidden bg-muted', className);

  if (type === 'IMAGE') {
    return <img src={url} alt={alt} className={cn(box, 'object-cover')} />;
  }

  const embedUrl = getEmbedUrl(url);
  if (embedUrl) {
    return (
      <iframe
        src={embedUrl}
        title={alt || 'Vídeo'}
        className={box}
        loading="lazy"
        // O site não manda referrer, mas o YouTube exige a origem para tocar (erro 153)
        referrerPolicy="strict-origin-when-cross-origin"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    );
  }

  if (isVideoFile(url)) {
    return <VideoPlayer src={url} className={className} />;
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className={cn(box, 'flex flex-col items-center justify-center gap-2 p-4 text-xs text-muted-foreground')}
    >
      <FileVideo className="h-8 w-8" />
      Abrir vídeo
    </a>
  );
}
