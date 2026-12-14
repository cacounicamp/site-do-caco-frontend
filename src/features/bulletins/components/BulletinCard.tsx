import { Link } from 'react-router-dom';
import { cn } from '@/shared/lib/utils';
import type { BulletinSummary } from '../api/bulletinsApi';

// Como em carta: "5 de dezembro", sem o zero na frente
const letterDate = (date: string) =>
  new Date(date).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });

interface BulletinCardProps {
  article: BulletinSummary;
  /** O mais recente: folha maior, com o título separado do texto. */
  lead?: boolean;
}

/** Um informe na lista: a folha de cima de uma pilha. */
export function BulletinCard({ article, lead }: BulletinCardProps) {
  return (
    <Link to={`/informes/${article.slug}`} className="group relative mb-2 mr-2 block h-[calc(100%-0.5rem)]">
      <span aria-hidden className="absolute inset-0 translate-x-2 translate-y-2 rounded-sm border bg-muted" />
      <span aria-hidden className="absolute inset-0 translate-x-1 translate-y-1 rounded-sm border bg-card" />
      <span
        className={cn(
          'relative flex h-full flex-col rounded-sm border bg-card p-4 group-hover:border-primary sm:p-6',
          lead && 'md:grid md:grid-cols-[2fr_3fr] md:gap-8',
        )}
      >
        <span
          className={cn(
            'block font-display font-bold leading-tight group-hover:underline',
            lead ? 'text-2xl md:text-3xl' : 'text-xl',
          )}
        >
          {article.title}
        </span>
        <span
          className={cn(
            'flex flex-1 flex-col',
            lead ? 'mt-3 border-t pt-3 md:mt-0 md:border-l md:border-t-0 md:pl-8 md:pt-0' : 'mt-2',
          )}
        >
          {article.summary && (
            <span className={cn('block text-muted-foreground', lead ? 'line-clamp-4 md:text-lg' : 'line-clamp-2')}>
              {article.summary}
            </span>
          )}
          <time
            dateTime={article.publishDate}
            className="mt-auto block pt-3 text-right text-sm italic text-muted-foreground"
          >
            Campinas, {letterDate(article.publishDate)}
          </time>
        </span>
      </span>
    </Link>
  );
}
