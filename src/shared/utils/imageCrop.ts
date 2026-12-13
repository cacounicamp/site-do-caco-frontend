export interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** `maxSize` limita o maior lado do resultado; use `image/png` para manter a transparência. */
export async function getCroppedImg(
  imageSrc: string,
  area: CropArea,
  { type = 'image/jpeg', maxSize = Infinity }: { type?: string; maxSize?: number } = {},
): Promise<Blob> {
  const image = await loadImage(imageSrc);
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Não foi possível criar contexto do canvas');

  const scale = Math.min(1, maxSize / Math.max(area.width, area.height));
  canvas.width = Math.round(area.width * scale);
  canvas.height = Math.round(area.height * scale);
  context.drawImage(image, area.x, area.y, area.width, area.height, 0, 0, canvas.width, canvas.height);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Falha ao criar blob da imagem'))), type, 0.95);
  });
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener('load', () => resolve(image));
    image.addEventListener('error', reject);
    image.src = url;
  });
}
