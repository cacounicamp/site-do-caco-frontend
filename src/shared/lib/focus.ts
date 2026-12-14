/**
 * Ao abrir um diálogo ou menu, o foco fica no painel, e não no primeiro botão (que apareceria
 * contornado, quase sempre o X). Com campos para preencher, vale o comportamento padrão.
 */
export function focusPanel(event: Event) {
  const panel = event.currentTarget as HTMLElement;
  if (panel.querySelector('input, textarea')) return;
  event.preventDefault();
  panel.focus();
}
