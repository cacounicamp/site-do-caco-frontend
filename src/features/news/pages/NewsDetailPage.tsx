import { useParams } from 'react-router-dom';
import { Calendar } from 'lucide-react';
import { Separator } from '@/shared/ui/separator';
import { MarkdownContent } from '@/shared/components/editor/MarkdownContent';
import { Spinner } from '@/shared/components/Spinner';
import { formatDate } from '@/shared/utils/dates';
import { useNewsArticle } from '../hooks/useNews';

export function NewsDetailPage() {
  // A rota só existe com slug
  const { slug = '' } = useParams();
  const { data: article, isPending, error } = useNewsArticle(slug);

  if (isPending) return <Spinner className="min-h-[60vh]" />;

  if (!article) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-destructive mb-2">Erro</h2>
          <p className="text-muted-foreground">{error?.message || 'Notícia não encontrada'}</p>
        </div>
      </div>
    );
  }

  return (
    <article className="container mx-auto px-4 py-8 max-w-3xl">
      <header className="mb-6">
        <h1 className="text-4xl md:text-5xl font-bold mb-6">{article.title}</h1>
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Calendar className="h-4 w-4" />
          <span>{formatDate(article.publishDate)}</span>
        </div>
        <Separator className="mb-6" />
      </header>

      {article.summary && (
        <div className="bg-muted/50 border-l-4 border-primary p-4 mb-6 rounded-r-lg">
          <p className="text-base text-muted-foreground italic leading-relaxed">{article.summary}</p>
        </div>
      )}

      {article.coverImage && (
        <div className="w-full rounded-lg overflow-hidden my-16 bg-muted max-w-lg mx-auto">
          <img src={article.coverImage} alt={article.title} className="w-full h-auto object-cover" />
        </div>
      )}

      <div className="prose prose-sm dark:prose-invert max-w-none">
        <MarkdownContent content={article.content ?? ''} />
      </div>
    </article>
  );
}
