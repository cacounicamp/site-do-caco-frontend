import type { ChangeEvent } from 'react';
import Cropper from 'react-easy-crop';
import { Crop, Upload } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { useToast } from '@/shared/ui/use-toast';
import type { ImageCropper } from '@/shared/hooks/useImageCropper';
import { MAX_BANNER_IMAGE_BYTES } from '../schemas/bannerSchema';

/** Recorte 21:9 mostrado no lugar do formulário, sem abrir um segundo diálogo. */
export function BannerCropStep({ cropper }: { cropper: ImageCropper }) {
  return (
    <div className="space-y-4">
      <div className="relative h-96 bg-black rounded-lg overflow-hidden">
        <Cropper
          image={cropper.imageSrc ?? undefined}
          crop={cropper.crop}
          zoom={cropper.zoom}
          aspect={21 / 9}
          onCropChange={cropper.setCrop}
          onZoomChange={cropper.setZoom}
          onCropComplete={cropper.onCropComplete}
        />
      </div>

      <label className="block space-y-2 text-sm font-medium">
        Zoom
        <input
          type="range"
          min={1}
          max={3}
          step="any"
          value={cropper.zoom}
          onChange={(e) => cropper.setZoom(Number(e.target.value))}
          className="w-full"
        />
      </label>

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

  const selectFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const problem =
      (!file.type.startsWith('image/') && 'Selecione um arquivo de imagem.') ||
      (file.size > MAX_BANNER_IMAGE_BYTES && 'A imagem deve ter no máximo 8 MB.');
    if (problem) {
      toast({ title: 'Imagem não aceita', description: problem, variant: 'destructive' });
      e.target.value = '';
      return;
    }
    cropper.handleFileSelect(e);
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

  const fileInput = (
    <input
      id="bannerImage"
      type="file"
      accept="image/*"
      onChange={selectFile}
      disabled={disabled}
      className="sr-only"
    />
  );

  if (!cropper.previewUrl) {
    return (
      <label
        htmlFor="bannerImage"
        className="flex flex-col items-center gap-2 border-2 border-dashed border-primary/30 rounded-lg p-10 cursor-pointer hover:border-primary/50 transition-colors"
      >
        <Upload className="h-10 w-10 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">Clique para escolher a imagem do banner (máx. 8 MB)</span>
        {fileInput}
      </label>
    );
  }

  return (
    <div className="space-y-2">
      <div className="w-full aspect-[21/9] rounded-lg overflow-hidden bg-muted">
        <img src={cropper.previewUrl} alt="Prévia do banner" className="w-full h-full object-cover" />
      </div>
      <div className="flex gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={recrop} disabled={disabled}>
          Recortar novamente
        </Button>
        <Button asChild variant="outline" size="sm">
          <label htmlFor="bannerImage" className="cursor-pointer">
            Trocar imagem
          </label>
        </Button>
        {fileInput}
      </div>
    </div>
  );
}
