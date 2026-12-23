import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import {
  FastForward,
  Loader2,
  Maximize,
  Minimize,
  Pause,
  Play,
  Rewind,
  VideoOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import { IconButton } from '@/shared/ui/icon-button';
import { Slider } from '@/shared/ui/slider';

const SKIP_SECONDS = 5;
/** Quanto tempo os controles ficam à vista sem ninguém mexer, durante a reprodução. */
const IDLE_MS = 3000;

/** Dois toques seguidos nesse intervalo viram um pulo no tempo. */
const DOUBLE_TAP_MS = 250;
/** Quanto tempo a indicação do pulo fica à vista. */
const FLASH_MS = 800;

const ON_VIDEO = 'text-white hover:bg-white/20 hover:text-white';

type FullscreenVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

const pad = (value: number) => String(value).padStart(2, '0');

/** `1:05`, ou `1:02:03` a partir de uma hora. */
function formatTime(seconds: number) {
  const total = Math.floor(Number.isFinite(seconds) ? seconds : 0);
  const [hours, minutes, rest] = [Math.floor(total / 3600), Math.floor((total % 3600) / 60), total % 60];
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(rest)}` : `${minutes}:${pad(rest)}`;
}

interface VideoPlayerProps {
  src: string;
  /** Classes da caixa toda (vídeo e controles): para altura, proporção e cantos. */
  className?: string;
  /** Mostrada no lugar do vídeo quando o navegador não consegue reproduzir. */
  errorMessage?: string;
  onError?: () => void;
}

/**
 * O player de vídeos em arquivo. Os controles são do site, e não do navegador, para ficarem iguais
 * no celular e no computador. Para YouTube e Vimeo, que são `iframe`, não serve.
 */
export function VideoPlayer({
  src,
  className,
  errorMessage = 'Não deu para reproduzir este vídeo.',
  onError,
}: VideoPlayerProps) {
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  /** Enquanto a pessoa arrasta a barra, ela manda no tempo mostrado. */
  const [scrubbing, setScrubbing] = useState<number | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [failed, setFailed] = useState(false);
  /** Mexeu há pouco: os controles aparecem. Parado em pausa, eles ficam sempre. */
  const [active, setActive] = useState(true);
  const idleTimer = useRef<number | undefined>(undefined);
  const overControls = useRef(false);
  /** O quanto já foi pulado em sequência (negativo: voltou), enquanto a indicação está à vista. */
  const [skipped, setSkipped] = useState<number | null>(null);
  const flashTimer = useRef<number | undefined>(undefined);
  const tapTimer = useRef<number | undefined>(undefined);

  const canFullscreen =
    typeof document !== 'undefined' &&
    (document.fullscreenEnabled || 'webkitEnterFullscreen' in HTMLVideoElement.prototype);

  const wake = useCallback(() => {
    setActive(true);
    window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => !overControls.current && setActive(false), IDLE_MS);
  }, []);
  useEffect(
    () => () => {
      window.clearTimeout(idleTimer.current);
      window.clearTimeout(flashTimer.current);
      window.clearTimeout(tapTimer.current);
    },
    [],
  );

  // O navegador avisa do tempo poucas vezes por segundo, e a barra andaria aos pulos
  useEffect(() => {
    if (!playing) return;
    let frame = requestAnimationFrame(function follow() {
      if (video.current) setTime(video.current.currentTime);
      frame = requestAnimationFrame(follow);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  useEffect(() => {
    const sync = () => setFullscreen(document.fullscreenElement === root.current);
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  const togglePlay = () => {
    const element = video.current;
    if (!element) return;
    if (element.paused) element.play().catch(() => setPlaying(false));
    else element.pause();
  };

  const toggleMute = () => {
    if (video.current) video.current.muted = !video.current.muted;
  };

  const skip = (seconds: number) => {
    const element = video.current;
    if (!element) return;
    element.currentTime = Math.min(Math.max(element.currentTime + seconds, 0), element.duration);
    // Pulos seguidos para o mesmo lado somam na indicação
    setSkipped((total) => (total !== null && Math.sign(total) === Math.sign(seconds) ? total + seconds : seconds));
    window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setSkipped(null), FLASH_MS);
  };

  /** Um toque pausa ou retoma; dois seguidos pulam para o lado tocado, e mais toques continuam pulando. */
  const onStageClick = (event: MouseEvent<HTMLButtonElement>) => {
    // Enter e espaço não têm lado: valem como um toque só
    if (event.detail === 0) return togglePlay();
    const box = event.currentTarget.getBoundingClientRect();
    const direction = event.clientX < box.left + box.width / 2 ? -1 : 1;
    if (tapTimer.current !== undefined || skipped !== null) {
      window.clearTimeout(tapTimer.current);
      tapTimer.current = undefined;
      skip(direction * SKIP_SECONDS);
      return;
    }
    tapTimer.current = window.setTimeout(() => {
      tapTimer.current = undefined;
      togglePlay();
    }, DOUBLE_TAP_MS);
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (document.fullscreenEnabled && root.current) {
      void root.current.requestFullscreen();
    } else {
      // O iPhone só amplia o próprio elemento de vídeo, com os controles dele
      (video.current as FullscreenVideo | null)?.webkitEnterFullscreen?.();
    }
  };

  const handleKey = (event: { key: string; target: EventTarget | null; preventDefault: () => void }) => {
    // A barra de tempo já usa as setas
    if ((event.target as HTMLElement).closest('[role=slider]')) return;
    const actions: Record<string, () => void> = {
      ArrowLeft: () => skip(-SKIP_SECONDS),
      ArrowRight: () => skip(SKIP_SECONDS),
      m: toggleMute,
      f: toggleFullscreen,
    };
    const action = actions[event.key];
    if (action) {
      event.preventDefault();
      action();
    }
  };
  const latestKey = useRef(handleKey);
  useEffect(() => {
    latestKey.current = handleKey;
  });

  // Tocando, as setas são do vídeo mesmo que o foco esteja em outro lugar da janela (o visualizador
  // da galeria, por exemplo, usaria as setas para trocar de item)
  useEffect(() => {
    if (!playing) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      const target = event.target as HTMLElement;
      // Quem está digitando, ou usando este player ou outro, já tem o que fazer com as setas
      if (target.closest('input, textarea, select, [contenteditable], [data-video-player]')) return;
      event.stopPropagation();
      latestKey.current(event);
      wake();
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [playing, wake]);

  const onKeyDown = (event: KeyboardEvent) => {
    wake();
    handleKey(event);
  };

  const shownTime = scrubbing ?? time;
  const controlsVisible = !playing || active;

  return (
    <div
      ref={root}
      data-video-player
      onKeyDown={onKeyDown}
      onPointerMove={wake}
      onPointerDown={wake}
      className={cn(
        'relative w-full overflow-hidden rounded-lg bg-neutral-950',
        // Sem controles, o cursor também some
        playing && !controlsVisible && 'cursor-none',
        className,
      )}
    >
      <div className="h-full">
        {failed ? (
          <p className="flex h-full min-h-40 flex-col items-center justify-center gap-2 p-6 text-center text-sm text-white/70">
            <VideoOff className="h-8 w-8" aria-hidden />
            {errorMessage}
          </p>
        ) : (
          <>
            <video
              ref={video}
              // O fragmento faz o iPhone mostrar o primeiro quadro, em vez de uma caixa preta
              src={src.includes('#') ? src : `${src}#t=0.001`}
              playsInline
              preload="metadata"
              className="block h-full w-full object-contain"
              onPlay={() => {
                setPlaying(true);
                wake();
              }}
              onPause={() => setPlaying(false)}
              onEnded={() => setPlaying(false)}
              onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
              onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
              onDurationChange={(e) => setDuration(e.currentTarget.duration)}
              onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
              onWaiting={() => setBuffering(true)}
              onPlaying={() => setBuffering(false)}
              onCanPlay={() => setBuffering(false)}
              onError={() => {
                setFailed(true);
                onError?.();
              }}
            />
            {/* Tocar no vídeo pausa ou retoma, como nos outros players */}
            <button
              type="button"
              onClick={onStageClick}
              aria-label={playing ? 'Pausar' : 'Reproduzir'}
              className="absolute inset-0 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            >
              {buffering ? (
                <Loader2 className="h-10 w-10 animate-spin text-white" aria-hidden />
              ) : (
                !playing && (
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg">
                    <Play className="h-7 w-7 fill-current" aria-hidden />
                  </span>
                )
              )}
            </button>
            {skipped !== null && (
              <div
                aria-hidden
                className={cn(
                  'pointer-events-none absolute top-1/2 flex -translate-y-1/2 flex-col items-center gap-0.5 rounded-full bg-black/60 px-5 py-4 text-white animate-in fade-in',
                  skipped < 0 ? 'left-[12%]' : 'right-[12%]',
                )}
              >
                {skipped < 0 ? (
                  <Rewind className="h-6 w-6 fill-current" />
                ) : (
                  <FastForward className="h-6 w-6 fill-current" />
                )}
                <span className="text-sm font-semibold tabular-nums">{Math.abs(skipped)} s</span>
              </div>
            )}
            {/* Para leitores de tela */}
            <span role="status" className="sr-only">
              {skipped !== null && `${skipped < 0 ? 'Voltou' : 'Avançou'} ${Math.abs(skipped)} segundos`}
            </span>
          </>
        )}
      </div>

      {!failed && (
        <div
          onPointerEnter={() => (overControls.current = true)}
          onPointerLeave={() => {
            overControls.current = false;
            wake();
          }}
          className={cn(
            'absolute inset-x-0 bottom-0 flex items-center gap-1 bg-gradient-to-t from-black/75 via-black/40 to-transparent px-1 pb-0.5 pt-6 text-white motion-safe:transition-opacity motion-safe:duration-300',
            !controlsVisible && 'pointer-events-none opacity-0',
          )}
        >
          <IconButton label={playing ? 'Pausar' : 'Reproduzir'} className={ON_VIDEO} onClick={togglePlay}>
            {playing ? <Pause /> : <Play />}
          </IconButton>
          <span className="shrink-0 text-xs tabular-nums drop-shadow">
            {formatTime(shownTime)} / {formatTime(duration)}
          </span>
          <Slider
            aria-label="Posição do vídeo"
            className="mx-2 min-w-0 flex-1"
            trackClassName="h-1.5 bg-white/30"
            rangeClassName="bg-rainbow-green-pastel"
            thumbClassName="h-4 w-4 border-0 bg-rainbow-green-pastel"
            min={0}
            max={duration || 1}
            step={0.01}
            disabled={!duration}
            value={[shownTime]}
            onValueChange={([value]) => setScrubbing(value)}
            onValueCommit={([value]) => {
              if (video.current) video.current.currentTime = value;
              setTime(value);
              setScrubbing(null);
            }}
          />
          <IconButton label={muted ? 'Ligar o som' : 'Desligar o som'} className={ON_VIDEO} onClick={toggleMute}>
            {muted ? <VolumeX /> : <Volume2 />}
          </IconButton>
          {canFullscreen && (
            <IconButton
              label={fullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
              className={ON_VIDEO}
              onClick={toggleFullscreen}
            >
              {fullscreen ? <Minimize /> : <Maximize />}
            </IconButton>
          )}
        </div>
      )}
    </div>
  );
}
