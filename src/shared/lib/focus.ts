/**
 * Mouse ou trackpad como ponteiro principal: quase sempre há teclado físico. Em tela de toque o
 * teclado é virtual, e abri-lo sozinho cobre metade da tela: quem decide é a pessoa, ao tocar no campo.
 */
export const hasPhysicalKeyboard = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/**
 * Ao abrir um diálogo ou menu, o foco fica no painel, e não no primeiro botão (que apareceria
 * contornado, quase sempre o X). Com campos para preencher, vale o comportamento padrão (foco no
 * primeiro campo), mas só com teclado físico.
 */
export function focusPanel(event: Event) {
  const panel = event.currentTarget as HTMLElement;
  if (hasPhysicalKeyboard() && panel.querySelector('input, textarea')) return;
  event.preventDefault();
  panel.focus();
}
