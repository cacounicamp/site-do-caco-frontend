import { describe, expect, it } from 'vitest';
import { keepBlankLines } from './keepBlankLines';

describe('keepBlankLines', () => {
  it('não mexe em uma linha em branco só', () => {
    expect(keepBlankLines('| a |\n| - |\n\ntexto')).toBe('| a |\n| - |\n\ntexto');
  });

  it('transforma as linhas a mais em espaço', () => {
    expect(keepBlankLines('um\n\n\ndois')).toBe('um\n\n&nbsp;\n\ndois');
  });

  it('não altera o que está dentro de um bloco de código', () => {
    const code = '```\na\n\n\nb\n```';
    expect(keepBlankLines(code)).toBe(code);
  });
});
