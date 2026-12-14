import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Share2 } from 'lucide-react';
import { MarkdownContent } from '@/shared/components/editor/MarkdownContent';
import { EmptyState } from '@/shared/components/EmptyState';
import { Spinner } from '@/shared/components/Spinner';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { useShare } from '@/shared/hooks/useShare';
import { Button } from '@/shared/ui/button';
import { IconButton } from '@/shared/ui/icon-button';
import { formatDate } from '@/shared/utils/dates';
import { useNewsArticle } from '../hooks/useNews';

/** Sem o título repetido no começo do texto. */
const withoutTitle = (content: string, title: string) => {
  const [first = '', ...rest] = content.trimStart().split('\n');
  const heading = /^#{1,2}\s+(.+)$/.exec(first.trim())?.[1];
  return heading?.toLowerCase() === title.trim().toLowerCase() ? rest.join('\n').trimStart() : content;
};

export function NewsDetailPage() {
  // A rota só existe com slug
  const { slug = '' } = useParams();
  const { data: article, isPending, error } = useNewsArticle(slug);
  const share = useShare();
  usePageTitle(article?.title ?? 'Notícia');

  if (isPending) return <Spinner className="min-h-[60vh]" />;

  if (!article) {
    return (
      <EmptyState
        as="h1"
        title="Notícia não encontrada"
        className="min-h-[60vh] justify-center"
        action={
          <Button asChild>
            <Link to="/noticias">Ver as notícias</Link>
          </Button>
        }
      >
        {error?.message}
      </EmptyState>
    );
  }

  return (
    <article className="container max-w-3xl py-6">
      <Link to="/noticias" className="mb-4 inline-flex items-center gap-1 text-sm text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" /> Notícias
      </Link>

      <header className="mb-6 border-b pb-4">
        <h1 className="mb-3 text-3xl font-bold md:text-4xl">{article.title}</h1>
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">{formatDate(article.publishDate)}</p>
          <IconButton label="Compartilhar" variant="outline" onClick={() => share(article.title)}>
            <Share2 />
          </IconButton>
        </div>
      </header>

      {article.summary && <p className="mb-6 text-lg text-muted-foreground">{article.summary}</p>}

      {article.coverImage && <img src={article.coverImage} alt="" className="mb-6 w-full rounded-xl" />}

      <MarkdownContent content={withoutTitle(article.content ?? '', article.title)} />
    </article>
  );
}
