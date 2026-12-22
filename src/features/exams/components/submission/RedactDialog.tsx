import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { ArrowLeft, ArrowRight, Eraser, Undo2, ZoomIn, ZoomOut } from 'lucide-react';
import { Spinner } from '@/shared/components/Spinner';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { IconButton } from '@/shared/ui/icon-button';
import { applyCovers, openPages, renderForEditing, type PageSource } from '../../utils/pageRender';
import { isUsable, rectFromPoints, type Point, type Rect } from '../../utils/redaction';

interface RedactDialogProps {
  /** O PDF, ou as fotos na ordem das páginas. */
  files: File[];
  onClose: () => void;
  /** Recebe o arquivo já com os retângulos; sem nenhum, recebe o que veio. */
  onApply: (files: File[]) => void;
}

const MAX_ZOOM = 5;
const BUTTON_ZOOM = 1.6;

interface View {
  scale: number;
  /** Deslocamento do centro da página, em pixels da tela. */
  x: number;
  y: number;
}

const FIT: View = { scale: 1, x: 0, y: 0 };
const limit = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const middle = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

/**
 * A página para a pessoa arrastar o dedo (ou o mouse) sobre o que quer esconder. Um dedo desenha; dois
 * dedos aproximam e movem a página, e o zoom do navegador não entra na conta (o `touch-none` o impede).
 */
function PageStage({ image, covers, onAdd }: { image: string | null; covers: Rect[]; onAdd: (rect: Rect) => void }) {
  const viewport = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const [view, setView] = useState(FIT);
  const [draft, setDraft] = useState<Rect | null>(null);

  const fingers = useRef(new Map<number, Point>());
  /** `ignore`: sobrou um dedo depois do zoom, que não deve riscar nada. */
  const mode = useRef<'idle' | 'draw' | 'pinch' | 'ignore'>('idle');
  const origin = useRef<Point | null>(null);
  const pinch = useRef<{ distance: number; scale: number; anchor: Point } | null>(null);

  const center = () => {
    const box = viewport.current!.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2, width: box.width, height: box.height };
  };

  /** O ponto da página (sem zoom, a partir do centro) que está sob um ponto da tela. */
  const underScreen = (point: Point, { scale, x, y }: View): Point => {
    const c = center();
    return { x: (point.x - c.x - x) / scale, y: (point.y - c.y - y) / scale };
  };

  /** A visão em que `anchor` fica sob `point`, sem deixar a página sair da tela. */
  const keepUnder = (anchor: Point, point: Point, scale: number): View => {
    const c = center();
    const room = (size: number, shown: number) => Math.max(0, (shown * scale - size) / 2);
    const maxX = room(c.width, page.current!.offsetWidth);
    const maxY = room(c.height, page.current!.offsetHeight);
    return {
      scale,
      x: limit(point.x - c.x - anchor.x * scale, -maxX, maxX),
      y: limit(point.y - c.y - anchor.y * scale, -maxY, maxY),
    };
  };

  const zoomBy = (factor: number, point?: Point) =>
    setView((current) => {
      const at = point ?? center();
      const scale = limit(current.scale * factor, 1, MAX_ZOOM);
      return keepUnder(underScreen(at, current), at, scale);
    });

  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    // O mouse aproxima com a rodinha; precisa de ouvinte não passivo para segurar a rolagem da página
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      if (page.current) zoomBy(Math.exp(-event.deltaY * 0.0015), { x: event.clientX, y: event.clientY });
    };
    element.addEventListener('wheel', onWheel, { passive: false });
    return () => element.removeEventListener('wheel', onWheel);
  });

  /** Onde o ponteiro está na página, de 0 a 1, já descontado o zoom. */
  const onPage = (event: PointerEvent): Point => {
    const box = page.current!.getBoundingClientRect();
    return { x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height };
  };

  const pair = () => {
    const [a, b] = [...fingers.current.values()];
    return { a, b, distance: Math.hypot(a.x - b.x, a.y - b.y) || 1 };
  };

  const down = (event: PointerEvent) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (fingers.current.size === 1) {
      mode.current = 'draw';
      origin.current = onPage(event);
    } else if (fingers.current.size === 2) {
      // O segundo dedo transforma o risco em gesto de zoom
      mode.current = 'pinch';
      origin.current = null;
      setDraft(null);
      const { a, b, distance } = pair();
      pinch.current = { distance, scale: view.scale, anchor: underScreen(middle(a, b), view) };
    }
  };

  const move = (event: PointerEvent) => {
    if (!fingers.current.has(event.pointerId)) return;
    fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (mode.current === 'draw' && origin.current) {
      setDraft(rectFromPoints(origin.current, onPage(event)));
    } else if (mode.current === 'pinch' && pinch.current && fingers.current.size === 2) {
      const { a, b, distance } = pair();
      const scale = limit((pinch.current.scale * distance) / pinch.current.distance, 1, MAX_ZOOM);
      setView(keepUnder(pinch.current.anchor, middle(a, b), scale));
    }
  };

  const up = (event: PointerEvent) => {
    fingers.current.delete(event.pointerId);
    if (mode.current === 'draw' && draft && isUsable(draft)) onAdd(draft);
    if (mode.current === 'draw') setDraft(null);
    mode.current = fingers.current.size === 0 ? 'idle' : 'ignore';
  };

  const cancel = (event: PointerEvent) => {
    fingers.current.delete(event.pointerId);
    setDraft(null);
    mode.current = fingers.current.size === 0 ? 'idle' : 'ignore';
  };

  return (
    <div className="relative">
      <div
        ref={viewport}
        className="flex h-[55dvh] touch-none select-none items-center justify-center overflow-hidden rounded-lg bg-muted"
      >
        {image ? (
          <div
            ref={page}
            className="relative inline-block max-w-full"
            style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
          >
            <img src={image} alt="" draggable={false} className="block max-h-[55dvh] max-w-full bg-white" />
            {[...covers, ...(draft ? [draft] : [])].map(({ x, y, w, h }, index) => (
              <div
                key={index}
                aria-hidden
                className="absolute bg-black"
                style={{ left: `${x * 100}%`, top: `${y * 100}%`, width: `${w * 100}%`, height: `${h * 100}%` }}
              />
            ))}
          </div>
        ) : (
          <Spinner />
        )}
        {/* Por cima de tudo, para os dedos nunca chegarem à página por baixo */}
        {image && (
          <div
            className="absolute inset-0 cursor-crosshair"
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={cancel}
          />
        )}
      </div>
      <div className="absolute bottom-2 right-2 flex gap-1">
        <IconButton
          label="Afastar"
          variant="secondary"
          disabled={!image || view.scale <= 1}
          onClick={() => zoomBy(1 / BUTTON_ZOOM)}
        >
          <ZoomOut />
        </IconButton>
        <IconButton
          label="Aproximar"
          variant="secondary"
          disabled={!image || view.scale >= MAX_ZOOM}
          onClick={() => zoomBy(BUTTON_ZOOM)}
        >
          <ZoomIn />
        </IconButton>
      </div>
    </div>
  );
}

/**
 * Cobrir nome, RA, nota ou assinatura com retângulos pretos antes de enviar. O arquivo refeito só tem
 * imagens, então o que foi coberto não dá para recuperar.
 */
export function RedactDialog({ files, onClose, onApply }: RedactDialogProps) {
  const [source, setSource] = useState<PageSource | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [covers, setCovers] = useState<Rect[][]>([]);
  /** A página já desenhada; `page` diz de qual, para não mostrar a anterior enquanto a nova carrega. */
  const [drawn, setDrawn] = useState<{ page: number; url: string } | null>(null);
  const [saving, setSaving] = useState<{ done: number; total: number } | null>(null);

  useEffect(() => {
    let opened: PageSource | null = null;
    let cancelled = false;
    openPages(files).then(
      (result) => {
        if (cancelled) return result.close();
        opened = result;
        setSource(result);
        setCovers(Array.from({ length: result.count }, () => []));
      },
      (failure: unknown) => !cancelled && setError(failure instanceof Error ? failure.message : 'Não deu para abrir.'),
    );
    return () => {
      cancelled = true;
      opened?.close();
    };
  }, [files]);

  useEffect(() => {
    if (!source) return;
    let cancelled = false;
    renderForEditing(source, page).then(
      (canvas) => !cancelled && setDrawn({ page, url: canvas.toDataURL('image/jpeg', 0.9) }),
      () => !cancelled && setError('Não deu para desenhar esta página.'),
    );
    return () => {
      cancelled = true;
    };
  }, [source, page]);

  const edit = (change: (current: Rect[]) => Rect[]) =>
    setCovers((all) => all.map((rects, index) => (index === page ? change(rects) : rects)));

  const image = drawn?.page === page ? drawn.url : null;
  const total = covers.reduce((sum, rects) => sum + rects.length, 0);
  const here = covers[page] ?? [];

  const apply = async () => {
    if (!source) return;
    setSaving({ done: 0, total: source.count });
    try {
      onApply(await applyCovers(source, files, covers, (done, all) => setSaving({ done, total: all })));
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Não deu para aplicar.');
      setSaving(null);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !saving && onClose()}>
      <DialogContent className="flex max-h-[96dvh] flex-col gap-3 p-4 sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Cobrir trechos</DialogTitle>
          <DialogDescription>
            Arraste um dedo sobre o que precisa sumir (nome, RA, nota, assinatura). Com dois dedos, aproxime e mova a
            página. O que for coberto não dá para recuperar.
          </DialogDescription>
        </DialogHeader>

        {error ? (
          <p role="alert" className="rounded-lg border border-destructive p-3 text-sm text-destructive">
            {error}
          </p>
        ) : (
          <>
            <PageStage image={image} covers={here} onAdd={(rect) => edit((current) => [...current, rect])} />
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                <IconButton label="Página anterior" disabled={page === 0} onClick={() => setPage(page - 1)}>
                  <ArrowLeft />
                </IconButton>
                <span className="min-w-24 text-center text-sm font-semibold">
                  Página {page + 1} de {source?.count ?? '…'}
                </span>
                <IconButton
                  label="Próxima página"
                  disabled={!source || page >= source.count - 1}
                  onClick={() => setPage(page + 1)}
                >
                  <ArrowRight />
                </IconButton>
              </div>
              <div className="flex items-center gap-1">
                <IconButton
                  label="Desfazer o último retângulo"
                  disabled={here.length === 0}
                  onClick={() => edit((current) => current.slice(0, -1))}
                >
                  <Undo2 />
                </IconButton>
                <IconButton label="Limpar a página" disabled={here.length === 0} onClick={() => edit(() => [])}>
                  <Eraser />
                </IconButton>
              </div>
            </div>
          </>
        )}

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={saving !== null}>
            Cancelar
          </Button>
          <Button onClick={apply} disabled={!source || saving !== null || total === 0}>
            {saving ? `Aplicando… ${saving.done}/${saving.total}` : 'Aplicar'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
