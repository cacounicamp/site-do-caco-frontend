/**
 * Utilitário para recortar imagens
 */

/** `maxSize` limita o maior lado do resultado; use `image/png` para manter a transparência. */
export async function getCroppedImg(imageSrc, croppedAreaPixels, { type = 'image/jpeg', maxSize = Infinity } = {}) {
  const image = await createImage(imageSrc);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Não foi possível criar contexto do canvas');
  }

  // Define o tamanho do canvas para a área recortada
  const scale = Math.min(1, maxSize / Math.max(croppedAreaPixels.width, croppedAreaPixels.height));
  canvas.width = Math.round(croppedAreaPixels.width * scale);
  canvas.height = Math.round(croppedAreaPixels.height * scale);

  // Desenha a imagem recortada no canvas
  ctx.drawImage(
    image,
    croppedAreaPixels.x,
    croppedAreaPixels.y,
    croppedAreaPixels.width,
    croppedAreaPixels.height,
    0,
    0,
    canvas.width,
    canvas.height
  );

  // Converte canvas para blob
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Falha ao criar blob da imagem'));
        return;
      }
      resolve(blob);
    }, type, 0.95);
  });
}

function createImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener('load', () => resolve(image));
    image.addEventListener('error', (error) => reject(error));
    image.src = url;
  });
}
