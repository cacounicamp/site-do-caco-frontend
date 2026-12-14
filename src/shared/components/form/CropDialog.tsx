import { useRef, type AnimationEvent } from 'react';
import Cropper from 'react-easy-crop';
import { Crop } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { ZoomSlider } from '@/shared/components/form/ZoomSlider';
import { cn } from '@/shared/lib/utils';
import type { ImageCropper } from '@/shared/hooks/useImageCropper';

interface CropDialogProps {
  cropper: ImageCropper;
  aspect: number;
  areaClassName?: string;
  cropShape?: 'rect' | 'round';
}

/** Janela de recorte. `cropper` vem de `useImageCropper`; `areaClassName` é o fundo atrás da imagem. */
export function CropDialog({ cropper, aspect, areaClassName = 'bg-black', cropShape = 'rect' }: CropDialogProps) {
  const cropperRef = useRef<Cropper>(null);

  // O recortador mede a área já com o zoom da animação de abertura (95%), e o quadro fica
  // menor que a imagem. Ao fim da animação, mede de novo.
  const measureAgain = (event: AnimationEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) cropperRef.current?.computeSizes();
  };

  return (
    <Dialog open={cropper.isModalOpen} onOpenChange={cropper.setIsModalOpen}>
      <DialogContent className="max-w-3xl" onAnimationEnd={measureAgain}>
        <DialogHeader>
          <DialogTitle>Ajustar Imagem</DialogTitle>
          <DialogDescription>Recorte e ajuste a imagem para melhor visualização.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* A borda fica por fora: dentro, entraria na medida do recortador */}
          <div className="rounded-lg overflow-hidden border">
            <div className={cn('relative h-96', areaClassName)}>
              <Cropper
                ref={cropperRef}
                image={cropper.imageSrc ?? undefined}
                crop={cropper.crop}
                zoom={cropper.zoom}
                aspect={aspect}
                cropShape={cropShape}
                showGrid={cropShape === 'rect'}
                onCropChange={cropper.setCrop}
                onZoomChange={cropper.setZoom}
                onCropComplete={cropper.onCropComplete}
              />
            </div>
          </div>

          <ZoomSlider value={cropper.zoom} onChange={cropper.setZoom} />
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button type="button" variant="outline" onClick={cropper.handleCancelCrop} disabled={cropper.loading}>
            Voltar
          </Button>
          <Button type="button" onClick={cropper.handleCropConfirm} disabled={cropper.loading}>
            {cropper.loading ? (
              'Processando...'
            ) : (
              <>
                <Crop className="h-4 w-4 mr-2" /> Confirmar Recorte
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
