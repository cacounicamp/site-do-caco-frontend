import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useScrollDirection } from './useScrollDirection';

function scrollTo(y: number) {
  vi.stubGlobal('scrollY', y);
  act(() => {
    window.dispatchEvent(new Event('scroll'));
  });
}

describe('useScrollDirection', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('some ao descer e volta ao subir ou chegar ao topo', () => {
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      callback(0);
      return null;
    });
    const { result } = renderHook(() => useScrollDirection());
    scrollTo(100);
    expect(result.current).toBe(false);
    scrollTo(60);
    expect(result.current).toBe(true);
    scrollTo(200);
    expect(result.current).toBe(false);
    scrollTo(5);
    expect(result.current).toBe(true);
  });
});
