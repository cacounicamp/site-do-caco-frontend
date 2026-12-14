import { Link } from 'react-router-dom';
import { formatDate } from '@/shared/utils/dates';
import type { NewsSummary } from '../api/newsApi';

/** Card compacto: deitado no celular, em pé nas grades maiores. */
export function NewsCard({ article }: { article: NewsSummary }) {
  return (
    <Link
      to={`/noticias/${article.slug}`}
      className="group flex h-full overflow-hidden rounded-xl border bg-card hover:border-primary sm:flex-col"
    >
      {article.coverImage ? (
        <img
          src={article.coverImage}
          alt=""
          loading="lazy"
          className="w-28 shrink-0 bg-muted object-cover sm:aspect-[3/2] sm:w-full"
        />
      ) : (
        <span aria-hidden className="w-28 shrink-0 bg-rainbow-rose-fill sm:aspect-[3/2] sm:w-full" />
      )}
      <span className="block min-w-0 p-3">
        <span className="line-clamp-2 font-display text-[17px] font-semibold leading-snug group-hover:underline">
          {article.title}
        </span>
        <span className="mt-1 block text-sm text-muted-foreground">{formatDate(article.publishDate)}</span>
      </span>
    </Link>
  );
}
