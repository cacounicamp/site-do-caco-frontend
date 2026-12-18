/** Texto pronto para comparar em buscas: sem acentos nem diferença entre maiúsculas e minúsculas. */
export function searchText(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

/** Se `text` contém `term`, ignorando acentos e maiúsculas. */
export function matchesSearch(text: string, term: string): boolean {
  return searchText(text).includes(searchText(term.trim()));
}
