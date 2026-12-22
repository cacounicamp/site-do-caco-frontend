/** Um retângulo sobre a página, em frações dela (0 a 1), para valer em qualquer resolução. */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Point {
  x: number;
  y: number;
}

/** Menor lado aceito: evita que um toque solto vire um retângulo. */
export const MIN_RECT = 0.01;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** O retângulo entre dois pontos, qualquer que seja a direção do arrasto, sem sair da página. */
export function rectFromPoints(a: Point, b: Point): Rect {
  const [x1, x2] = [clamp(a.x), clamp(b.x)].sort((p, q) => p - q);
  const [y1, y2] = [clamp(a.y), clamp(b.y)].sort((p, q) => p - q);
  return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
}

export const isUsable = ({ w, h }: Rect) => w >= MIN_RECT && h >= MIN_RECT;
