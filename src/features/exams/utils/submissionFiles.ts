/** As mesmas regras do backend, para avisar antes de gastar o envio. */
export const PDF_TYPE = 'application/pdf';
const PHOTO_TYPES = ['image/jpeg', 'image/png'];
export const SUBMISSION_ACCEPT = [PDF_TYPE, ...PHOTO_TYPES].join(',');

const MB = 1024 * 1024;
const MAX_FILE_MB = 30;
const MAX_TOTAL_MB = 60;
export const MAX_PHOTOS = 10;

export const isPdf = (file: { type: string }) => file.type === PDF_TYPE;

/**
 * Junta o que foi escolhido ao que já havia. É um PDF **ou** fotos: escolher um PDF troca tudo,
 * e escolher fotos tira o PDF. `rejected` diz por que algo ficou de fora.
 */
export function addFiles(current: File[], chosen: File[]): { files: File[]; rejected: string | null } {
  const pdfs = chosen.filter(isPdf);
  const photos = chosen.filter((file) => PHOTO_TYPES.includes(file.type));
  const unknown = chosen.length - pdfs.length - photos.length;
  const notAccepted = unknown > 0 ? 'Só aceitamos PDF, JPEG ou PNG. Fotos HEIC precisam ser convertidas.' : null;

  if (pdfs.length > 0) {
    const extra = pdfs.length > 1 || photos.length > 0 ? 'Envie um PDF só, ou só fotos.' : null;
    return { files: [pdfs[0]], rejected: notAccepted ?? extra };
  }
  if (photos.length === 0) return { files: current, rejected: notAccepted };

  const all = [...current.filter((file) => !isPdf(file)), ...photos];
  const full = all.length > MAX_PHOTOS ? `São no máximo ${MAX_PHOTOS} fotos.` : null;
  return { files: all.slice(0, MAX_PHOTOS), rejected: notAccepted ?? full };
}

/** Por que o conjunto não pode ser enviado (já com as fotos comprimidas), ou `null`. */
export function filesProblem(files: { size: number }[]) {
  if (files.length === 0) return 'Escolha um PDF ou as fotos da prova';
  if (files.some((file) => file.size > MAX_FILE_MB * MB)) return `Cada arquivo pode ter até ${MAX_FILE_MB} MB.`;
  if (files.reduce((total, file) => total + file.size, 0) > MAX_TOTAL_MB * MB)
    return `Os arquivos somam mais de ${MAX_TOTAL_MB} MB.`;
  return null;
}

const LONG_SIDE = 2400;
const SMALL_ENOUGH = 1.5 * MB;

/**
 * Reduz a foto para o tamanho que o servidor usaria de qualquer forma, o que deixa o envio bem mais
 * rápido. Se o navegador não conseguir, vai o original.
 */
export async function compressPhoto(file: File): Promise<File> {
  if (isPdf(file)) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, LONG_SIDE / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size <= SMALL_ENOUGH) return file;

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext('2d');
    if (!context) return file;
    // PNG transparente viraria preto em JPEG
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, '.jpg'), { type: 'image/jpeg' });
  } catch {
    return file;
  }
}
