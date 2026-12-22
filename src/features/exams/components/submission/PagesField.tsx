import { useState } from 'react';
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  rectSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Camera, EyeOff, ExternalLink, FileText, Plus, Trash2 } from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import { useObjectUrl } from '@/shared/hooks/useObjectUrl';
import { Button } from '@/shared/ui/button';
import { FileButton, FileDropzone } from '@/shared/ui/file-picker';
import { IconButton } from '@/shared/ui/icon-button';
import { useToast } from '@/shared/ui/use-toast';
import { addFiles, isPdf, MAX_PHOTOS, SUBMISSION_ACCEPT } from '../../utils/submissionFiles';
import { RedactDialog } from './RedactDialog';

/** Foto pequena, para conferir qual é qual. */
export function PhotoThumb({
  file,
  label,
  className,
  draggable,
}: {
  file: File;
  label: string;
  className?: string;
  draggable?: boolean;
}) {
  const url = useObjectUrl(file);
  return url ? (
    <img src={url} alt={label} draggable={draggable} className={className} />
  ) : (
    <div className={className} />
  );
}

function PdfRow({ file, onRemove }: { file: File; onRemove: () => void }) {
  const url = useObjectUrl(file);
  return (
    <div className="flex items-center gap-2 rounded-lg border bg-card p-2 pl-3">
      <FileText className="h-6 w-6 shrink-0 text-primary" aria-hidden />
      <p className="min-w-0 flex-1 truncate text-sm font-semibold">{file.name}</p>
      {url && (
        <IconButton label="Abrir o PDF para conferir" asChild>
          <a href={url} target="_blank" rel="noopener noreferrer">
            <ExternalLink />
          </a>
        </IconButton>
      )}
      <IconButton label="Tirar o PDF" onClick={onRemove}>
        <Trash2 />
      </IconButton>
    </div>
  );
}

const fileIds = new WeakMap<File, string>();
/** Um nome estável para cada arquivo: a posição muda quando reordena. */
const fileId = (file: File) => {
  if (!fileIds.has(file)) fileIds.set(file, crypto.randomUUID());
  return fileIds.get(file)!;
};

function PhotoTile({ id, file, index, onRemove }: { id: string; file: File; index: number; onRemove: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn('overflow-hidden rounded-lg border bg-card', isDragging && 'z-10 opacity-50')}
    >
      <div
        {...attributes}
        {...listeners}
        className="relative cursor-grab select-none active:cursor-grabbing [-webkit-touch-callout:none]"
        onContextMenu={(event) => event.preventDefault()}
      >
        <PhotoThumb
          file={file}
          label={`Página ${index + 1}`}
          className="h-40 w-full bg-muted object-contain"
          draggable={false}
        />
        <span className="absolute left-1 top-1 rounded-full bg-black/70 px-2 py-0.5 text-xs font-bold text-white">
          {index + 1}
        </span>
      </div>
      <div className="flex justify-end">
        <IconButton label={`Tirar a página ${index + 1}`} onClick={onRemove}>
          <Trash2 />
        </IconButton>
      </div>
    </li>
  );
}

/** O arquivo da prova: um PDF ou fotos, na ordem das páginas. */
export function PagesField({ files, onChange }: { files: File[]; onChange: (files: File[]) => void }) {
  const { toast } = useToast();
  const [covering, setCovering] = useState(false);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
    // No toque o mesmo gesto rola a página: só vira arrasto depois de segurar
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const add = (chosen: File[]) => {
    const result = addFiles(files, chosen);
    if (result.rejected) toast({ title: result.rejected, variant: 'destructive' });
    onChange(result.files);
  };

  const remove = (index: number) => onChange(files.filter((_, i) => i !== index));

  if (files.length === 0) {
    return (
      <FileDropzone accept={SUBMISSION_ACCEPT} multiple onFiles={add} className="min-h-36 rounded-xl p-6">
        <Camera className="h-9 w-9 text-primary" aria-hidden />
        <span className="font-semibold">Escolher PDF ou fotos</span>
        <span className="text-xs text-muted-foreground">
          Um PDF, ou até {MAX_PHOTOS} fotos (JPEG ou PNG), uma por página.
        </span>
      </FileDropzone>
    );
  }

  const cover = (
    <Button type="button" variant="outline" size="sm" onClick={() => setCovering(true)}>
      <EyeOff /> Cobrir nome e RA
    </Button>
  );
  const dialog = covering && (
    <RedactDialog
      files={files}
      onClose={() => setCovering(false)}
      onApply={(covered) => {
        onChange(covered);
        setCovering(false);
      }}
    />
  );

  if (isPdf(files[0])) {
    return (
      <div className="space-y-2">
        <PdfRow file={files[0]} onRemove={() => remove(0)} />
        <div className="flex flex-wrap gap-2">
          {cover}
          <FileButton variant="outline" size="sm" accept={SUBMISSION_ACCEPT} multiple onFiles={add}>
            Trocar arquivo
          </FileButton>
        </div>
        {dialog}
      </div>
    );
  }

  const ids = files.map(fileId);
  const reorder = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = ids.indexOf(String(active.id));
    const to = ids.indexOf(String(over.id));
    if (from !== -1 && to !== -1) onChange(arrayMove(files, from, to));
  };

  return (
    <div className="space-y-2">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={reorder}>
        <SortableContext items={ids} strategy={rectSortingStrategy}>
          <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {files.map((file, index) => (
              <PhotoTile key={ids[index]} id={ids[index]} file={file} index={index} onRemove={() => remove(index)} />
            ))}
          </ol>
        </SortableContext>
      </DndContext>
      {files.length > 1 && (
        <p className="text-xs text-muted-foreground">
          Arraste a foto para reordenar. Na tela de toque, segure antes de arrastar.
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {cover}
        {files.length < MAX_PHOTOS && (
          <FileButton variant="outline" size="sm" accept={SUBMISSION_ACCEPT} multiple onFiles={add}>
            <Plus /> Mais páginas
          </FileButton>
        )}
      </div>
      {dialog}
    </div>
  );
}
