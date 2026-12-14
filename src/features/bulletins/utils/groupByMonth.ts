import type { BulletinSummary } from '../api/bulletinsApi';

/** Informes separados por mês de publicação, na ordem em que chegam (do mais novo ao mais antigo). */
export function groupByMonth<T extends Pick<BulletinSummary, 'publishDate'>>(articles: T[]) {
  const groups = new Map<string, { key: string; month: string; year: number; articles: T[] }>();

  for (const article of articles) {
    const date = new Date(article.publishDate);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    const group = groups.get(key) ?? {
      key,
      month: date.toLocaleDateString('pt-BR', { month: 'long' }),
      year: date.getFullYear(),
      articles: [],
    };
    group.articles.push(article);
    groups.set(key, group);
  }

  return [...groups.values()];
}
