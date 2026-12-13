import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary';

function Broken(): never {
  throw new Error('chunk sumiu');
}

describe('ErrorBoundary', () => {
  afterEach(cleanup);

  it('mostra o aviso e se recupera ao trocar de rota', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { rerender } = render(
      <ErrorBoundary resetKey="/a">
        <Broken />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('alert')).toBeDefined();

    rerender(
      <ErrorBoundary resetKey="/b">
        <p>ok</p>
      </ErrorBoundary>,
    );
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByText('ok')).toBeDefined();
    vi.restoreAllMocks();
  });
});
