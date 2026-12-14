import Cropper from 'react-easy-crop';
import { Crop, Upload } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { FileButton, FileDropzone } from '@/shared/ui/file-picker';
import { ZoomSlider } from '@/shared/components/form/ZoomSlider';
import { useToast } from '@/shared/ui/use-toast';
import type { ImageCropper } from '@/shared/hooks/useImageCropper';
import { MAX_BANNER_IMAGE_BYTES } from '../schemas/bannerSchema';

/** Recorte 16:9 mostrado no lugar do formulário, sem abrir um segundo diálogo. */
export function BannerCropStep({ cropper }: { cropper: ImageCropper }) {
  return (
    <div className="space-y-4">
      <div className="relative h-96 bg-black rounded-lg overflow-hidden">
        <Cropper
          image={cropper.imageSrc ?? undefined}
          crop={cropper.crop}
          zoom={cropper.zoom}
          aspect={16 / 9}
          onCropChange={cropper.setCrop}
          onZoomChange={cropper.setZoom}
          onCropComplete={cropper.onCropComplete}
        />
      </div>

      <ZoomSlider value={cropper.zoom} onChange={cropper.setZoom} />

      {cropper.error && (
        <p role="alert" className="text-sm text-destructive">
          {cropper.error}
        </p>
      )}

      <div className="flex gap-3">
        <Button type="button" variant="outline" onClick={cropper.handleCancelCrop} className="flex-1">
          Voltar
        </Button>
        <Button type="button" onClick={cropper.handleCropConfirm} disabled={cropper.loading} className="flex-1">
          <Crop className="h-4 w-4" />
          {cropper.loading ? 'Processando...' : 'Confirmar Recorte'}
        </Button>
      </div>
    </div>
  );
}

/** Escolha da imagem do banner. `cropper` vem de `useImageCropper`. */
export function BannerImageField({ cropper, disabled }: { cropper: ImageCropper; disabled?: boolean }) {
  const { toast } = useToast();

  const selectFile = ([file]: File[]) => {
    if (file.size > MAX_BANNER_IMAGE_BYTES) {
      toast({ title: 'Imagem não aceita', description: 'A imagem deve ter no máximo 8 MB.', variant: 'destructive' });
      return;
    }
    cropper.loadImage(file);
  };

  const recrop = async () => {
    if (cropper.imageSrc) {
      cropper.setIsModalOpen(true);
      return;
    }
    if (!cropper.previewUrl) return;
    try {
      const response = await fetch(cropper.previewUrl);
      cropper.loadImage(await response.blob());
    } catch {
      toast({ title: 'Não foi possível carregar a imagem para recorte', variant: 'destructive' });
    }
  };

  if (!cropper.previewUrl) {
    return (
      <FileDropzone accept="image/*" onFiles={selectFile} disabled={disabled} className="p-10">
        <Upload className="h-10 w-10 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">Clique ou arraste a imagem do banner (máx. 8 MB)</span>
      </FileDropzone>
    );
  }

  return (
    <div className="space-y-2">
      <div className="w-full aspect-video rounded-lg overflow-hidden bg-muted">
        <img src={cropper.previewUrl} alt="Prévia do banner" className="w-full h-full object-contain" />
      </div>
      <div className="flex gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={recrop} disabled={disabled}>
          Recortar novamente
        </Button>
        <FileButton accept="image/*" onFiles={selectFile} disabled={disabled} variant="outline" size="sm">
          Trocar imagem
        </FileButton>
      </div>
    </div>
  );
}
