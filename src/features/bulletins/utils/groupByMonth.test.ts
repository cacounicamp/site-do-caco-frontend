import { describe, expect, it } from 'vitest';
import { groupByMonth } from './groupByMonth';

const published = (publishDate: string) => ({ publishDate });

describe('groupByMonth', () => {
  it('separa por mês e ano, mantendo a ordem de chegada', () => {
    const groups = groupByMonth(
      ['2026-12-12T10:00:00', '2026-12-01T00:00:00', '2026-11-30T23:00:00', '2025-12-05T10:00:00'].map(published),
    );

    expect(groups.map(({ month, year, articles }) => [month, year, articles.length])).toEqual([
      ['dezembro', 2026, 2],
      ['novembro', 2026, 1],
      ['dezembro', 2025, 1],
    ]);
  });
});
