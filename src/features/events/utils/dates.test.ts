import { describe, expect, it } from 'vitest';
import { formatSchedule, isOvernight, lastDay } from './dates';

const now = new Date(2026, 0, 1);

describe('datas de eventos', () => {
  it('junta dia e horário', () => {
    expect(formatSchedule('2026-03-14T14:00:00', '2026-03-14T18:00:00', now)).toBe('sáb, 14 mar · 14h–18h');
  });

  it('mostra o dia todo quando não há horários', () => {
    expect(formatSchedule('2026-03-14T00:00:00', '2026-03-14T23:59:00', now)).toBe('sáb, 14 mar · o dia todo');
  });

  it('trata o que vira a meia-noite como um dia só', () => {
    const [start, end] = ['2026-12-13T22:21:00', '2026-12-14T02:21:00'];
    expect(isOvernight(start, end)).toBe(true);
    expect(lastDay(start, end).getDate()).toBe(13);
    expect(formatSchedule(start, end, now)).toBe('dom, 13 dez · 22h21 até 2h21 de seg');
  });

  it('escreve o ano quando não é o atual e mostra os dois dias', () => {
    expect(formatSchedule('2025-03-14T14:00:00', '2025-03-16T18:00:00', now)).toBe(
      'sex, 14 mar 2025, 14h até dom, 16 mar 2025, 18h',
    );
  });
});
