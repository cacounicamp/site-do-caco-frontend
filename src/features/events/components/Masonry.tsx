import type { Key, ReactNode } from 'react';
import { useMediaQuery } from '@/shared/hooks/useMediaQuery';

/** Quantas colunas cabem, conforme a tela e quanto há para mostrar. */
function useColumns(count: number) {
  const md = useMediaQuery('(min-width: 768px)');
  const lg = useMediaQuery('(min-width: 1024px)');
  const xl = useMediaQuery('(min-width: 1280px)');
  if (!md) return 2;
  // Com pouca coisa, menos colunas e itens maiores
  if (!lg || count <= 3) return 3;
  return xl && count >= 12 ? 5 : 4;
}

interface MasonryProps<T> {
  items: T[];
  getKey: (item: T) => Key;
  children: (item: T, index: number) => ReactNode;
}

/**
 * Colunas em que cada item tem a própria altura, como no Pinterest. Os itens são
 * distribuídos um por coluna, então a ordem continua sendo da esquerda para a direita.
 */
export function Masonry<T>({ items, getKey, children }: MasonryProps<T>) {
  const count = useColumns(items.length);
  const columns = Array.from({ length: count }, (_, column) =>
    items.map((item, index) => ({ item, index })).filter(({ index }) => index % count === column),
  );

  return (
    <div
      data-masonry
      className="grid items-start gap-2 md:gap-3"
      style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
    >
      {columns.map((column, position) => (
        <ul key={position} className="space-y-2 md:space-y-3">
          {column.map(({ item, index }) => (
            <li key={getKey(item)} className="relative">
              {children(item, index)}
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}
