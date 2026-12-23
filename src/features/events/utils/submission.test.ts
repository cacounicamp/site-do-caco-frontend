import { describe, expect, it } from 'vitest';
import { fileProblem, isVideoLink } from './submission';

const MB = 1024 * 1024;

describe('fileProblem', () => {
  it.each([
    ['image/jpeg', 5 * MB],
    ['image/png', 30 * MB],
    ['video/quicktime', 1024 * MB],
  ])('aceita %s de %i bytes', (type, size) => {
    expect(fileProblem({ type, size })).toBeNull();
  });

  it.each([
    ['image/jpeg', 30 * MB + 1, /foto passa/],
    ['video/mp4', 1024 * MB + 1, /vídeo passa/],
    ['image/heic', MB, /Formato não aceito/],
    ['application/pdf', MB, /Formato não aceito/],
  ])('recusa %s de %i bytes', (type, size, message) => {
    expect(fileProblem({ type, size })).toMatch(message);
  });
});

describe('isVideoLink', () => {
  it.each(['https://youtu.be/dQw4w9WgXcQ', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'https://vimeo.com/123456'])(
    'aceita %s',
    (url) => expect(isVideoLink(url)).toBe(true),
  );

  it.each(['http://youtu.be/dQw4w9WgXcQ', 'https://exemplo.com/video.mp4', 'https://youtube.com/@canal', 'oi'])(
    'recusa %s',
    (url) => expect(isVideoLink(url)).toBe(false),
  );
});
