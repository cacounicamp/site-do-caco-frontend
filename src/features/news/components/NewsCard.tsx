import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { formatDate } from '@/shared/utils/dates';
import type { NewsSummary } from '../api/newsApi';

const month = (date: Date) => date.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '');

/** Uma notícia na lista, como uma manchete: a data numa coluna da cor da seção e o texto ao lado. */
export function NewsCard({ article }: { article: NewsSummary }) {
  const date = new Date(article.publishDate);

  return (
    <Link
      to={`/noticias/${article.slug}`}
      className="group flex overflow-hidden rounded-xl border bg-card hover:border-rainbow-rose-ink"
    >
      <time
        dateTime={article.publishDate}
        aria-label={formatDate(article.publishDate)}
        className="flex w-20 shrink-0 flex-col items-center justify-center bg-rainbow-rose-fill py-4 font-mono text-rainbow-rose-ink sm:w-28"
      >
        <span className="text-3xl font-bold leading-none sm:text-4xl">{date.getDate()}</span>
        <span className="mt-1 text-sm font-bold uppercase">{month(date)}</span>
        <span className="text-xs">{date.getFullYear()}</span>
      </time>

      <span className="block min-w-0 flex-1 p-4 sm:p-6">
        <span className="block font-display text-2xl font-bold leading-tight group-hover:underline sm:text-3xl">
          {article.title}
        </span>
        {article.summary && (
          <span className="mt-2 line-clamp-3 block text-muted-foreground sm:text-lg">{article.summary}</span>
        )}
      </span>

      <ArrowRight aria-hidden className="mr-5 hidden h-6 w-6 shrink-0 self-center text-rainbow-rose-ink sm:block" />
    </Link>
  );
}
