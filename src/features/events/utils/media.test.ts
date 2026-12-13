import { describe, expect, it } from 'vitest';
import { detectMediaType, getEmbedUrl, parseMediaUrls } from './media';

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
