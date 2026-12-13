import type { GalleryItem } from '../api/eventsApi';

/** Endereço para tocar um vídeo do YouTube ou Vimeo num iframe. */
export function getEmbedUrl(url: string) {
  const youtube = url.match(/(?:youtube\.com\/watch\?(?:.*&)?v=|youtu\.be\/)([\w-]{6,})/i);
  if (youtube) return `https://www.youtube.com/embed/${youtube[1]}`;

  const vimeo = url.match(/vimeo\.com\/(\d+)/i);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;

  return null;
}

export const isVideoFile = (url: string) => /\.(mp4|webm|ogg|mov)(\?|#|$)/i.test(url);

export const detectMediaType = (url: string): GalleryItem['type'] =>
  getEmbedUrl(url) || isVideoFile(url) ? 'VIDEO' : 'IMAGE';

/** Um link por linha. Só http(s) é aceito. */
export function parseMediaUrls(text: string) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const isWebUrl = (line: string) => /^https?:\/\/\S+$/i.test(line);
  return { urls: lines.filter(isWebUrl), invalid: lines.filter((line) => !isWebUrl(line)) };
}
