import { describe, expect, it } from 'vitest';
import { detectMediaType, getEmbedUrl, getVideoThumbnailUrl, parseMediaUrls } from './media';

describe('getVideoThumbnailUrl', () => {
  it.each(['https://youtu.be/dQw4w9WgXcQ', 'https://www.youtube.com/watch?t=3&v=dQw4w9WgXcQ'])(
    'monta a capa de %s',
    (url) => {
      expect(getVideoThumbnailUrl(url)).toBe('https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg');
    },
  );

  it.each(['https://vimeo.com/123456', 'https://exemplo.com/clipe.mp4'])('não inventa capa para %s', (url) => {
    expect(getVideoThumbnailUrl(url)).toBeNull();
  });
});

describe('mídia da galeria', () => {
  it.each([
    'https://www.youtube.com/watch?v=abc123def',
    'https://www.youtube.com/watch?t=10&v=abc123def',
    'https://youtu.be/abc123def',
  ])('gera o player de %s', (url) => {
    expect(getEmbedUrl(url)).toBe('https://www.youtube.com/embed/abc123def');
  });

  it('reconhece vídeos e imagens', () => {
    expect(detectMediaType('https://vimeo.com/123')).toBe('VIDEO');
    expect(detectMediaType('https://x.org/a.mp4?s=1')).toBe('VIDEO');
    expect(detectMediaType('https://x.org/a.jpg')).toBe('IMAGE');
  });

  it('separa por linha e recusa o que não é link', () => {
    expect(parseMediaUrls('https://x.org/w_1,h_2/a.jpg\n\nfoto.jpg')).toEqual({
      urls: ['https://x.org/w_1,h_2/a.jpg'],
      invalid: ['foto.jpg'],
    });
  });
});
