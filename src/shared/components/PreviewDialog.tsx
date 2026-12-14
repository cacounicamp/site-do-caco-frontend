import { useState } from 'react';
import { Eye } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/shared/ui/dialog';
import { IconButton } from '@/shared/ui/icon-button';
import { MarkdownContent } from '@/shared/components/editor/MarkdownContent';

interface PreviewDialogProps {
  title: string;
  subtitle?: string;
  /** Data, horário: a linha abaixo do título. */
  meta?: string;
  image?: string | null;
  content: string;
}

/** Como o texto vai aparecer no site, antes de salvar. */
export function PreviewDialog({ title, subtitle, meta, image, content }: PreviewDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <IconButton label="Pré-visualizar" variant="outline" onClick={() => setOpen(true)}>
        <Eye />
      </IconButton>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          <DialogTitle className="text-3xl font-bold leading-tight">{title || 'Sem título'}</DialogTitle>
          <DialogDescription>{meta || 'Pré-visualização'}</DialogDescription>
          {subtitle && <p className="text-xl text-muted-foreground">{subtitle}</p>}
          {image && <img src={image} alt="" className="mx-auto max-h-80 rounded-lg object-contain" />}
          <MarkdownContent content={content} />
        </DialogContent>
      </Dialog>
    </>
  );
}
