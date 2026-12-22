/**
 * Desenha as páginas de uma prova (PDF ou fotos) e refaz o arquivo com retângulos pretos por cima.
 * O arquivo refeito só tem imagens: o que foi coberto some de verdade, não fica por baixo.
 */
import type { PDFDocumentProxy } from 'pdfjs-dist';
import type { Rect } from './redaction';
import { isPdf } from './submissionFiles';

export interface PageSource {
  count: number;
  /** A página desenhada com o lado maior em `longSide` pixels. */
  render(index: number, longSide: number): Promise<HTMLCanvasElement>;
  /** O tamanho original da página, na unidade que o arquivo usa. */
  size(index: number): Promise<{ width: number; height: number }>;
  close(): void;
}

const EDIT_SIDE = 1600;
const OUTPUT_SIDE = 2400;
const JPEG_QUALITY = 0.88;

const blankCanvas = (width: number, height: number) => {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return canvas;
};

function photoSource(files: File[]): PageSource {
  const bitmaps = new Map<number, Promise<ImageBitmap>>();
  const bitmap = (index: number) => {
    const found = bitmaps.get(index) ?? createImageBitmap(files[index]);
    bitmaps.set(index, found);
    return found;
  };
  return {
    count: files.length,
    async render(index, longSide) {
      const image = await bitmap(index);
      const scale = Math.min(1, longSide / Math.max(image.width, image.height));
      const canvas = blankCanvas(image.width * scale, image.height * scale);
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Seu navegador não conseguiu desenhar a página.');
      context.fillStyle = '#fff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      return canvas;
    },
    async size(index) {
      const { width, height } = await bitmap(index);
      return { width, height };
    },
    close() {
      bitmaps.forEach((pending) => void pending.then((image) => image.close()).catch(() => undefined));
    },
  };
}

async function pdfSource(file: File): Promise<PageSource> {
  // Só quem for cobrir trechos baixa o leitor de PDF
  const pdfjs = await import('pdfjs-dist');
  const { default: workerSrc } = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
  pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;

  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
  let document_: PDFDocumentProxy;
  try {
    document_ = await task.promise;
  } catch (error) {
    const locked = error instanceof pdfjs.PasswordException;
    throw new Error(locked ? 'Este PDF tem senha.' : 'Não foi possível ler o PDF.');
  }

  return {
    count: document_.numPages,
    async render(index, longSide) {
      const page = await document_.getPage(index + 1);
      const natural = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: longSide / Math.max(natural.width, natural.height) });
      const canvas = blankCanvas(viewport.width, viewport.height);
      await page.render({ canvas, viewport, background: '#fff' }).promise;
      return canvas;
    },
    async size(index) {
      const { width, height } = (await document_.getPage(index + 1)).getViewport({ scale: 1 });
      return { width, height };
    },
    close() {
      void task.destroy();
    },
  };
}

/** Abre o que a pessoa escolheu: um PDF, ou as fotos na ordem das páginas. */
export async function openPages(files: File[]): Promise<PageSource> {
  return isPdf(files[0]) ? pdfSource(files[0]) : photoSource(files);
}

/** A página mostrada no editor. */
export const renderForEditing = (source: PageSource, index: number) => source.render(index, EDIT_SIDE);

const toBlob = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Não deu para salvar a página.'))),
      'image/jpeg',
      JPEG_QUALITY,
    ),
  );

async function renderCovered(source: PageSource, index: number, covers: Rect[]) {
  const canvas = await source.render(index, OUTPUT_SIDE);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Seu navegador não conseguiu desenhar a página.');
  context.fillStyle = '#000';
  for (const { x, y, w, h } of covers) {
    context.fillRect(x * canvas.width, y * canvas.height, w * canvas.width, h * canvas.height);
  }
  return canvas;
}

const renamed = (file: File, extension: string) => file.name.replace(/\.\w+$/, '') + extension;

/**
 * O arquivo com os retângulos aplicados. `covers[i]` são os da página `i`. Fotos sem retângulo ficam
 * como estavam; num PDF com algum retângulo, todas as páginas viram imagem.
 */
export async function applyCovers(
  source: PageSource,
  files: File[],
  covers: Rect[][],
  onProgress?: (done: number, total: number) => void,
): Promise<File[]> {
  if (covers.every((page) => page.length === 0)) return files;

  if (!isPdf(files[0])) {
    const result: File[] = [];
    for (const [index, file] of files.entries()) {
      if (covers[index].length === 0) {
        result.push(file);
      } else {
        const blob = await toBlob(await renderCovered(source, index, covers[index]));
        result.push(new File([blob], renamed(file, '.jpg'), { type: 'image/jpeg' }));
      }
      onProgress?.(index + 1, files.length);
    }
    return result;
  }

  // Só carregado agora: é o que gera o PDF novo
  const { default: JsPdf } = await import('jspdf');
  let pdf: InstanceType<typeof JsPdf> | null = null;
  for (let index = 0; index < source.count; index++) {
    const { width, height } = await source.size(index);
    const format: [number, number] = [width, height];
    const orientation = width > height ? 'landscape' : 'portrait';
    if (pdf) pdf.addPage(format, orientation);
    else pdf = new JsPdf({ unit: 'pt', format, orientation, compress: true });

    const canvas = await renderCovered(source, index, covers[index] ?? []);
    pdf.addImage(canvas.toDataURL('image/jpeg', JPEG_QUALITY), 'JPEG', 0, 0, width, height);
    onProgress?.(index + 1, source.count);
  }
  const blob = pdf!.output('blob');
  return [new File([blob], renamed(files[0], '.pdf'), { type: 'application/pdf' })];
}
