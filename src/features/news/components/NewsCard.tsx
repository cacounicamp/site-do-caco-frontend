import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Calendar } from 'lucide-react';
import { Card, CardContent } from '@/shared/ui/card';
import { formatDate } from '@/shared/utils/dates';
import { cn } from '@/shared/lib/utils';
import type { NewsSummary } from '../api/newsApi';

/** Card de notícia. Com `actions` (gerenciamento) não vira link; sem, leva à notícia. */
export function NewsCard({ article, actions }: { article: NewsSummary; actions?: ReactNode }) {
  const card = (
    <Card className="overflow-hidden h-full border-border/60 hover:border-primary/30 hover:shadow-md transition-all duration-300 flex flex-col">
      {article.coverImage ? (
        <div className="aspect-video w-full overflow-hidden bg-muted">
          <img src={article.coverImage} alt={article.title} className="w-full h-full object-cover" loading="lazy" />
        </div>
      ) : (
        <div className="aspect-video w-full bg-muted/60 flex items-center justify-center text-muted-foreground text-sm">
          Sem imagem de capa
        </div>
      )}

      <CardContent className="p-5 flex flex-col flex-1">
        <h3
          className={cn(
            'text-lg font-semibold line-clamp-2 leading-tight h-14 mb-2',
            !actions && 'group-hover:text-primary transition-colors',
          )}
        >
          {article.title}
        </h3>

        <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed flex-grow mb-3">
          {article.summary?.trim() || 'Sem resumo disponível.'}
        </p>

        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-auto pt-3 border-t border-border/50">
          <Calendar className="h-3.5 w-3.5" />
          <span>{formatDate(article.publishDate) || 'Data não informada'}</span>
        </div>

        {actions && <div className="flex gap-2 pt-2">{actions}</div>}
      </CardContent>
    </Card>
  );

  if (actions) return card;

  return (
    <Link to={`/noticias/${article.slug}`} className="group block h-full">
      {card}
    </Link>
  );
}
