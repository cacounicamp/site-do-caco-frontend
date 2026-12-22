import { useEffect, useState } from 'react';
import { ExternalLink, FileText } from 'lucide-react';
import { Spinner } from '@/shared/components/Spinner';
import { useObjectUrl } from '@/shared/hooks/useObjectUrl';
import { openPages } from '../../utils/pageRender';
import { isPdf } from '../../utils/submissionFiles';
import { PhotoThumb } from './PagesField';

const THUMB = 'h-28 w-20 rounded-md border bg-muted object-contain';

/** A primeira página do PDF, pequena. `null` enquanto desenha ou se não der. */
function usePdfCover(file: File) {
  const [cover, setCover] = useState<{ file: File; url: string | null; pages: number } | null>(null);
  useEffect(() => {
    let cancelled = false;
    openPages([file]).then(
      async (source) => {
        try {
          const canvas = await source.render(0, 400);
          if (!cancelled) setCover({ file, url: canvas.toDataURL('image/jpeg', 0.8), pages: source.count });
        } finally {
          source.close();
        }
      },
      () => !cancelled && setCover({ file, url: null, pages: 0 }),
    );
    return () => {
      cancelled = true;
    };
  }, [file]);
  return cover?.file === file ? cover : null;
}

function OpenLink({ file, children }: { file: File; children: React.ReactNode }) {
  const url = useObjectUrl(file);
  return (
    <a
      href={url ?? undefined}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
    >
      {children} <ExternalLink className="h-3.5 w-3.5" aria-hidden />
    </a>
  );
}

function PdfPreview({ file }: { file: File }) {
  const cover = usePdfCover(file);
  return (
    <div className="flex items-center gap-3">
      {cover?.url ? (
        <img src={cover.url} alt="Primeira página" className={THUMB} />
      ) : (
        <div className={`${THUMB} flex items-center justify-center`}>
          {cover ? <FileText className="h-6 w-6 text-muted-foreground" aria-hidden /> : <Spinner />}
        </div>
      )}
      <div className="space-y-1">
        <p className="text-sm">{cover?.pages ? `${cover.pages} página(s)` : 'PDF'}</p>
        <OpenLink file={file}>Abrir o PDF</OpenLink>
      </div>
    </div>
  );
}

/** O arquivo como vai ser enviado: miniaturas, e um jeito de abrir para ver em tamanho real. */
export function FilePreview({ files }: { files: File[] }) {
  if (files.length === 0) return null;
  if (isPdf(files[0])) return <PdfPreview file={files[0]} />;
  return (
    <ul className="flex gap-3 overflow-x-auto pb-1">
      {files.map((file, index) => (
        <li key={`${file.name}-${index}`} className="shrink-0 space-y-1">
          <PhotoThumb file={file} label={`Página ${index + 1}`} className={THUMB} />
          <OpenLink file={file}>Abrir {index + 1}</OpenLink>
        </li>
      ))}
    </ul>
  );
}
