import type { ReactNode } from 'react';
import { Crop, Trash2, Upload } from 'lucide-react';
import { IconButton } from '@/shared/ui/icon-button';
import { FileButton, FileDropzone } from '@/shared/ui/file-picker';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';
import { CropDialog } from '@/shared/components/form/CropDialog';
import type { ImageCropper } from '@/shared/hooks/useImageCropper';

interface CoverImageFieldProps {
  cropper: ImageCropper;
  disabled?: boolean;
  aspect: number;
  title?: string;
  description?: ReactNode;
}

/** Escolha, recorte e remoção da capa. `cropper` vem de `useImageCropper`. */
export function CoverImageField({
  cropper,
  disabled,
  aspect,
  title = 'Imagem de Destaque',
  description,
}: CoverImageFieldProps) {
  const selectFile = ([file]: File[]) => cropper.loadImage(file);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {!cropper.previewUrl ? (
          <FileDropzone accept="image/*" onFiles={selectFile} disabled={disabled} className="h-32 w-full gap-0">
            <Upload className="w-8 h-8 text-muted-foreground/50 mb-2" />
            <span className="text-sm text-muted-foreground">Clique ou arraste uma imagem</span>
            <span className="text-xs text-muted-foreground">PNG, JPG, WebP</span>
          </FileDropzone>
        ) : (
          <div className="w-64 space-y-2">
            <div className="overflow-hidden rounded-lg border bg-muted" style={{ aspectRatio: aspect }}>
              <img src={cropper.previewUrl} alt="Prévia da capa" className="h-full w-full object-cover" />
            </div>
            <div className="flex justify-end gap-1">
              {cropper.imageSrc && (
                <IconButton label="Recortar" variant="outline" onClick={() => cropper.setIsModalOpen(true)}>
                  <Crop />
                </IconButton>
              )}
              <FileButton
                accept="image/*"
                onFiles={selectFile}
                disabled={disabled}
                size="icon"
                variant="outline"
                aria-label="Trocar imagem"
              >
                <Upload />
              </FileButton>
              <IconButton
                label="Remover capa"
                variant="outline"
                className="text-destructive hover:text-destructive"
                onClick={cropper.handleRemove}
              >
                <Trash2 />
              </IconButton>
            </div>
          </div>
        )}
      </CardContent>

      <CropDialog cropper={cropper} aspect={aspect} />
    </Card>
  );
}
