import { useId, useRef, type AnimationEvent } from 'react';
import Cropper from 'react-easy-crop';
import { Crop } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { Label } from '@/shared/ui/label';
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
  const zoomId = useId();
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

          <div className="space-y-2">
            <div className="flex justify-between">
              <Label htmlFor={zoomId} className="text-sm font-medium">
                Zoom
              </Label>
              <span className="text-xs text-muted-foreground">{cropper.zoom.toFixed(1)}x</span>
            </div>
            <input
              id={zoomId}
              type="range"
              min={1}
              max={3}
              step="any"
              value={cropper.zoom}
              onChange={(e) => cropper.setZoom(Number(e.target.value))}
              className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
            />
          </div>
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
