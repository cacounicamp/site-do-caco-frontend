import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import { cn } from '@/shared/lib/utils';

// O padrão remove <u>, que o botão de sublinhado do editor gera
const sanitizeSchema = {
  ...defaultSchema,
  tagNames: [...defaultSchema.tagNames, 'u'],
};

export function MarkdownContent({ content }) {

  const contentWithFixedNewlines = content
    .split(/\r?\n/)
    .map((line) => (line.trim() === '' ? '&nbsp;  ' : line))
    .join('\n');

  return (
    <div className="prose prose-lg max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkBreaks]}
        // A sanitização precisa vir depois do rehypeRaw, que transforma o HTML em elementos
        rehypePlugins={[rehypeRaw, [rehypeSanitize, sanitizeSchema]]}
        components={{
          h1: ({ node, ...props }) => (
            <h1 className="text-4xl font-bold mt-8 mb-4" {...props} />
          ),
          h2: ({ node, ...props }) => (
            <h2 className="text-3xl font-bold mt-6 mb-3" {...props} />
          ),
          h3: ({ node, ...props }) => (
            <h3 className="text-2xl font-semibold mt-4 mb-2" {...props} />
          ),
          p: ({ node, ...props }) => (
            <p className="mb-4 leading-relaxed" {...props} />
          ),
          ul: ({ node, ...props }) => (
            <ul className="list-disc pl-6 mb-4 space-y-2" {...props} />
          ),
          ol: ({ node, ...props }) => (
            <ol className="list-decimal pl-6 mb-4 space-y-2" {...props} />
          ),
          blockquote: ({ node, ...props }) => (
            <blockquote
              className="border-l-4 border-primary pl-4 italic my-4"
              {...props}
            />
          ),
          // Bloco de código vem dentro de <pre>; fora dele, `code` é o trecho no meio da frase
          pre: ({ node, ...props }) => (
            <pre
              className="bg-muted text-foreground p-4 rounded-lg overflow-x-auto mb-4 [&>code]:bg-transparent [&>code]:p-0"
              {...props}
            />
          ),
          code: ({ node, className, ...props }) => (
            <code className={cn('bg-muted px-1.5 py-0.5 rounded text-sm font-mono', className)} {...props} />
          ),
          img: ({ node, ...props }) => (
            <img
              className="rounded-lg my-6 max-w-full h-auto mx-auto block"
              loading="lazy"
              {...props}
            />
          ),
          a: ({ node, ...props }) => (
            <a
              className="text-primary hover:underline font-medium"
              target="_blank"
              rel="noopener noreferrer"
              {...props}
            />
          ),
        }}
      >
        {contentWithFixedNewlines}
      </ReactMarkdown>
    </div>
  );
}
