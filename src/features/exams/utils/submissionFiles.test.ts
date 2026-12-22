import { describe, expect, it } from 'vitest';
import { addFiles, filesProblem } from './submissionFiles';

const file = (name: string, type: string) => new File(['x'], name, { type });
const pdf = file('p.pdf', 'application/pdf');
const photo = file('f.jpg', 'image/jpeg');

describe('addFiles', () => {
  it('troca fotos por PDF e PDF por fotos, nunca os dois', () => {
    expect(addFiles([photo], [pdf]).files).toEqual([pdf]);
    expect(addFiles([pdf], [photo]).files).toEqual([photo]);
  });

  it('acumula fotos até dez e recusa outros formatos', () => {
    const many = addFiles([photo], Array(12).fill(photo));
    expect(many.files).toHaveLength(10);
    expect(many.rejected).toContain('10');

    const heic = addFiles([photo], [file('a.heic', 'image/heic')]);
    expect(heic.files).toEqual([photo]);
    expect(heic.rejected).toContain('HEIC');
  });
});

describe('filesProblem', () => {
  const MB = 1024 * 1024;

  it('confere o tamanho de cada um e a soma', () => {
    expect(filesProblem([])).not.toBeNull();
    expect(filesProblem([{ size: 31 * MB }])).toContain('30');
    expect(filesProblem([{ size: 25 * MB }, { size: 25 * MB }, { size: 25 * MB }])).toContain('60');
    expect(filesProblem([{ size: 25 * MB }])).toBeNull();
  });
});
