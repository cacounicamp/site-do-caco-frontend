/**
 * Uma linha em branco separa parágrafos, como sempre no Markdown. As que vierem a mais
 * viram espaço na tela. Blocos de código ficam como foram escritos.
 */
export function keepBlankLines(content: string) {
  const out: string[] = [];
  let fence: string | null = null;
  let blanks = 0;

  for (const line of content.split(/\r?\n/)) {
    const marker = /^\s*(```|~~~)/.exec(line)?.[1] ?? null;
    if (fence === null && line.trim() === '') {
      blanks += 1;
      // A primeira fica vazia: é ela que encerra tabelas, listas e parágrafos
      if (blanks > 1) out.push('&nbsp;');
      out.push('');
      continue;
    }
    blanks = 0;
    if (marker) fence = fence === null ? marker : fence === marker ? null : fence;
    out.push(line);
  }

  return out.join('\n');
}
