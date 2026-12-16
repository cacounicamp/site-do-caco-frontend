import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/shared/hooks/useAuth';
import { saveRedirect } from '@/shared/lib/redirect';
import type { GalleryItem } from '../api/eventsApi';
import { GalleryViewer } from './GalleryViewer';
import { Masonry } from './Masonry';
import { MediaThumb } from './MediaThumb';
import { ReportDialog } from './gallery/ReportDialog';

/** Mosaico de fotos e vídeos, cada foto na sua proporção. Clicar abre numa janela. */
export function EventGallery({ slug, title, items }: { slug: string; title: string; items: GalleryItem[] }) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [selected, setSelected] = useState<number | null>(null);
  const [reporting, setReporting] = useState<string | null>(null);

  const report = (item: GalleryItem) => {
    if (isAuthenticated) return setReporting(item.id);
    saveRedirect(`/eventos/${slug}?aba=galeria`);
    navigate('/login');
  };

  return (
    <>
      <Masonry items={items} getKey={(media) => media.id}>
        {(media, index) => (
          <button
            type="button"
            onClick={() => setSelected(index)}
            aria-label={`Abrir item ${index + 1} da galeria`}
            className="block w-full overflow-hidden rounded-xl border-2 border-transparent bg-muted hover:border-primary"
          >
            <MediaThumb
              type={media.type}
              url={media.mediaUrl}
              thumbnailUrl={media.type === 'VIDEO' ? media.thumbnailUrl : null}
              fit="natural"
            />
          </button>
        )}
      </Masonry>

      <GalleryViewer title={title} items={items} index={selected} onChange={setSelected} onReport={report} />
      {reporting && <ReportDialog key={reporting} itemId={reporting} onClose={() => setReporting(null)} />}
    </>
  );
}
