import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import { keepBlankLines } from './keepBlankLines';

// O padrão remove <u>, que o botão de sublinhado do editor gera
const sanitizeSchema = {
  ...defaultSchema,
  tagNames: [...(defaultSchema.tagNames ?? []), 'u'],
};

export function MarkdownContent({ content }: { content: string }) {
  return (
    <div className="prose max-w-none dark:prose-invert prose-headings:font-display prose-a:text-primary prose-code:before:content-none prose-code:after:content-none prose-pre:bg-muted prose-pre:text-foreground prose-img:mx-auto prose-img:rounded-lg">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkBreaks]}
        // A sanitização precisa vir depois do rehypeRaw, que transforma o HTML em elementos
        rehypePlugins={[rehypeRaw, [rehypeSanitize, sanitizeSchema]]}
        components={{
          // O título da página já é o único H1
          h1: ({ node, ...props }) => <h2 {...props} />,
          // Tabela larga rola dentro dela mesma, sem alargar a página
          table: ({ node, ...props }) => (
            <div className="overflow-x-auto">
              <table {...props} />
            </div>
          ),
          img: ({ node, alt = '', ...props }) => <img alt={alt} loading="lazy" {...props} />,
          // Link de fora abre em outra aba; do próprio site, na mesma
          a: ({ node, href, ...props }) =>
            /^https?:\/\//i.test(href ?? '') ? (
              <a href={href} target="_blank" rel="noopener noreferrer" {...props} />
            ) : (
              <a href={href} {...props} />
            ),
        }}
      >
        {keepBlankLines(content)}
      </ReactMarkdown>
    </div>
  );
}
