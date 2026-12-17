import type { ReactNode } from 'react';

/** As listas do painel: uma linha por item, com as ações sempre à vista. */
export function AdminList({ children }: { children: ReactNode }) {
  return <ul className="divide-y overflow-hidden rounded-xl border bg-card">{children}</ul>;
}

interface AdminRowProps {
  /** Só identifica o item: não é clicável. */
  image?: ReactNode;
  title: string;
  /** Sem ele, o título é só texto. */
  onEdit?: () => void;
  meta?: ReactNode;
  tags?: ReactNode;
  actions: ReactNode;
}

export function AdminRow({ image, title, onEdit, meta, tags, actions }: AdminRowProps) {
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 p-3">
      {image}
      <div className="min-w-[12rem] flex-1">
        {onEdit ? (
          <button type="button" onClick={onEdit} className="text-left font-display font-semibold hover:underline">
            {title}
          </button>
        ) : (
          <p className="font-display font-semibold">{title}</p>
        )}
        {meta && <p className="text-sm text-muted-foreground">{meta}</p>}
      </div>
      {tags}
      <div className="ml-auto flex items-center gap-1">{actions}</div>
    </li>
  );
}

const THUMB = 'h-14 w-[100px] shrink-0 rounded bg-muted object-cover';

export function AdminThumb({ src, square }: { src?: string | null; square?: boolean }) {
  const className = square ? `${THUMB} !w-14` : THUMB;
  return src ? <img src={src} alt="" loading="lazy" className={className} /> : <span className={className} />;
}
