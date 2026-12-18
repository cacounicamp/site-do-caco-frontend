import { describe, expect, it } from 'vitest';
import { examTypeStyle } from './labels';

describe('examTypeStyle', () => {
  it('mantém a cor do tipo ao mudar a ordem', () => {
    const type = { id: 't', name: 'Lista de Exercícios', displayOrder: 1 };
    expect(examTypeStyle({ ...type, displayOrder: 7 })).toBe(examTypeStyle(type));
  });

  it('usa a cor fixa dos tipos conhecidos, sem diferenciar maiúsculas', () => {
    expect(examTypeStyle({ id: 'a', name: ' P1 ', displayOrder: 3 })).toBe(
      examTypeStyle({ id: 'b', name: 'p1', displayOrder: 0 }),
    );
  });
});
