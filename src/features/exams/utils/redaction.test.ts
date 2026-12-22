import { describe, expect, it } from 'vitest';
import { isUsable, rectFromPoints } from './redaction';

describe('rectFromPoints', () => {
  it('não depende da direção do arrasto', () => {
    const forward = rectFromPoints({ x: 0.2, y: 0.3 }, { x: 0.6, y: 0.5 });
    const backward = rectFromPoints({ x: 0.6, y: 0.5 }, { x: 0.2, y: 0.3 });
    expect(backward).toEqual(forward);
    expect(forward.x).toBeCloseTo(0.2);
    expect(forward.y).toBeCloseTo(0.3);
    expect(forward.w).toBeCloseTo(0.4);
    expect(forward.h).toBeCloseTo(0.2);
  });

  it('não sai da página', () => {
    expect(rectFromPoints({ x: -0.5, y: 0.5 }, { x: 1.5, y: 2 })).toEqual({ x: 0, y: 0.5, w: 1, h: 0.5 });
  });
});

describe('isUsable', () => {
  it('descarta toques que mal se moveram', () => {
    expect(isUsable({ x: 0, y: 0, w: 0.002, h: 0.3 })).toBe(false);
    expect(isUsable({ x: 0, y: 0, w: 0.2, h: 0.05 })).toBe(true);
  });
});
