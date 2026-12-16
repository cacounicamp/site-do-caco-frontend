import { useState } from 'react';
import { FileVideo, Image as ImageIcon, Play } from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import { getVideoThumbnailUrl, isVideoFile } from '../utils/media';

interface MediaThumbProps {
  type: 'IMAGE' | 'VIDEO';
  url: string | null;
  thumbnailUrl?: string | null;
  /** O `url` é um arquivo de vídeo mesmo sem ter extensão (uma prévia local, por exemplo). */
  videoFile?: boolean;
  /** `contain` mostra tudo dentro da caixa dada; `natural` faz a caixa ter a proporção da mídia. */
  fit: 'contain' | 'natural';
  /** Tamanho e cantos: vêm de quem usa. */
  className?: string;
}

/**
 * A miniatura de uma foto ou de um vídeo, sempre sem cortar. Para vídeo vale, nesta ordem:
 * a miniatura do servidor, a capa do YouTube e o primeiro quadro do próprio arquivo.
 */
export function MediaThumb({ type, url, thumbnailUrl, videoFile = false, fit, className }: MediaThumbProps) {
  const [failed, setFailed] = useState(false);
  const video = type === 'VIDEO';
  const cover = !thumbnailUrl && url && video ? getVideoThumbnailUrl(url) : null;
  const image = thumbnailUrl ?? (video ? cover : url);
  const frame = !image && video && url && (videoFile || isVideoFile(url)) ? url : null;
  const empty = failed || (!image && !frame);
  const natural = fit === 'natural';
  const fill = !natural
    ? 'absolute inset-0 h-full w-full object-contain'
    : // A capa do YouTube vem em 4:3, com tarjas pretas em volta do 16:9
      cover
      ? 'block aspect-video w-full object-cover'
      : 'block h-auto w-full';
  const Fallback = video ? FileVideo : ImageIcon;

  return (
    <span
      className={cn(
        'relative flex items-center justify-center overflow-hidden bg-muted text-muted-foreground',
        // Uma panorâmica ficaria baixa demais para tocar
        natural && 'min-h-20 w-full',
        natural && empty && 'aspect-video',
        video && 'bg-neutral-900',
        className,
      )}
    >
      {empty ? (
        !video && <Fallback className="h-1/4 max-h-8 w-1/4 max-w-8" />
      ) : image ? (
        <img src={image} alt="" loading="lazy" className={fill} onError={() => setFailed(true)} />
      ) : (
        // O `#t` pede ao navegador um quadro logo depois do começo, que costuma não ser preto
        <video
          src={`${frame}#t=0.5`}
          muted
          playsInline
          preload="metadata"
          tabIndex={-1}
          className={cn(fill, 'pointer-events-none')}
          onError={() => setFailed(true)}
        />
      )}
      {video && (
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="flex aspect-square w-1/3 min-w-6 max-w-11 items-center justify-center rounded-full bg-white/90 text-neutral-900">
            <Play className="h-1/2 w-1/2 fill-current" />
          </span>
        </span>
      )}
    </span>
  );
}
