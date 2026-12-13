import { useId } from 'react';
import Cropper from 'react-easy-crop';
import { Crop, Trash2, Upload } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { Label } from '@/shared/ui/label';

function CropDialog({ cropper, aspect }) {
  const zoomId = useId();

  return (
    <Dialog open={cropper.isModalOpen} onOpenChange={cropper.setIsModalOpen}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Ajustar Imagem</DialogTitle>
          <DialogDescription>Recorte e ajuste a imagem para melhor visualização.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="relative h-96 bg-black rounded-lg overflow-hidden border">
            <Cropper
              image={cropper.imageSrc}
              crop={cropper.crop}
              zoom={cropper.zoom}
              aspect={aspect}
              onCropChange={cropper.setCrop}
              onZoomChange={cropper.setZoom}
              onCropComplete={cropper.onCropComplete}
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <Label htmlFor={zoomId} className="text-sm font-medium">Zoom</Label>
              <span className="text-xs text-muted-foreground">{cropper.zoom.toFixed(1)}x</span>
            </div>
            <input
              id={zoomId}
              type="range"
              min={1}
              max={3}
              step={0.1}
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
            {cropper.loading ? 'Processando...' : <><Crop className="h-4 w-4 mr-2" /> Confirmar Recorte</>}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Escolha, recorte e remoção da capa. `cropper` vem de `useImageCropper`. */
export function CoverImageField({ cropper, disabled, aspect, title = 'Imagem de Destaque', description }) {
  const inputId = useId();
  const fileInput = (
    <input id={inputId} type="file" accept="image/*" onChange={cropper.handleFileSelect} disabled={disabled} className="hidden" />
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {!cropper.previewUrl ? (
          <label
            htmlFor={inputId}
            className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-muted-foreground/25 rounded-lg cursor-pointer hover:bg-muted/50 transition-colors"
          >
            <Upload className="w-8 h-8 text-muted-foreground/50 mb-2" />
            <span className="text-sm text-muted-foreground">Clique para fazer upload de uma imagem</span>
            <span className="text-xs text-muted-foreground">PNG, JPG, WebP</span>
            {fileInput}
          </label>
        ) : (
          <div className="relative w-64 group rounded-lg overflow-hidden bg-muted border">
            <div className="aspect-video w-64">
              <img src={cropper.previewUrl} alt="Preview da capa" className="w-full h-full object-cover" />
            </div>
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity flex items-center justify-center gap-3">
              {cropper.imageSrc && (
                <Button type="button" size="sm" variant="secondary" onClick={() => cropper.setIsModalOpen(true)}>
                  <Crop className="h-4 w-4 mr-2" />
                  Recortar
                </Button>
              )}
              <Button asChild size="sm" variant="secondary">
                <label htmlFor={inputId} className="cursor-pointer">Trocar</label>
              </Button>
              <Button type="button" size="sm" variant="destructive" onClick={cropper.handleRemove} aria-label="Remover capa">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            {fileInput}
          </div>
        )}
      </CardContent>

      <CropDialog cropper={cropper} aspect={aspect} />
    </Card>
  );
}
