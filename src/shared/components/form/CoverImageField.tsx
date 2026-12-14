import type { ReactNode } from 'react';
import { Crop, Trash2, Upload } from 'lucide-react';
import { Button } from '@/shared/ui/button';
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
          <div className="relative w-64 group rounded-lg overflow-hidden bg-muted border">
            <div className="w-64" style={{ aspectRatio: aspect }}>
              <img src={cropper.previewUrl} alt="Preview da capa" className="w-full h-full object-cover" />
            </div>
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity flex items-center justify-center gap-3">
              {cropper.imageSrc && (
                <Button type="button" size="sm" variant="secondary" onClick={() => cropper.setIsModalOpen(true)}>
                  <Crop className="h-4 w-4 mr-2" />
                  Recortar
                </Button>
              )}
              <FileButton accept="image/*" onFiles={selectFile} disabled={disabled} size="sm" variant="secondary">
                Trocar
              </FileButton>
              <Button
                type="button"
                size="sm"
                variant="destructive"
                onClick={cropper.handleRemove}
                aria-label="Remover capa"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>

      <CropDialog cropper={cropper} aspect={aspect} />
    </Card>
  );
}
