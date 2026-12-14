import { Crop, Undo2, Upload } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { FileDropzone } from '@/shared/ui/file-picker';
import { CropDialog } from '@/shared/components/form/CropDialog';
import { useImageCropper } from '@/shared/hooks/useImageCropper';

// Basta para a tela e mantém o PNG bem abaixo do limite de envio
const MAX_SIDE = 1024;

interface StickerImageInputProps {
  value: File | null;
  onChange: (file: File | null) => void;
  currentUrl?: string | null;
  error?: { message?: string };
  disabled?: boolean;
}

/** Escolhe a imagem por clique ou arrastando e a recorta. `currentUrl` é a imagem já salva. */
export function StickerImageInput({ value, onChange, currentUrl, error, disabled }: StickerImageInputProps) {
  // PNG mantém o fundo transparente
  const cropper = useImageCropper(null, { type: 'image/png', maxSize: MAX_SIDE, onCrop: onChange });

  const select = ([file]: File[]) => cropper.loadImage(file);

  const source = value ? cropper.previewUrl : currentUrl;

  return (
    <div className="flex flex-col items-center gap-2">
      <FileDropzone
        accept="image/*"
        onFiles={select}
        disabled={disabled}
        invalid={Boolean(error)}
        className="h-64 w-64 gap-0 rounded-xl sm:h-80 sm:w-80"
      >
        {source ? (
          <img src={source} alt="Prévia da figurinha" className="w-full h-full object-cover" />
        ) : (
          <>
            <Upload className="w-10 h-10 text-primary mb-2" />
            <span className="text-sm font-semibold">Clique ou arraste</span>
            <span className="text-xs text-muted-foreground">PNG, JPG ou WEBP</span>
          </>
        )}
      </FileDropzone>

      {source && <p className="text-xs text-muted-foreground">Clique na imagem para trocar</p>}
      {value && (
        <div className="flex gap-2">
          {cropper.imageSrc && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => cropper.setIsModalOpen(true)}
              disabled={disabled}
            >
              <Crop className="w-4 h-4 mr-1" /> Recortar
            </Button>
          )}
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange(null)} disabled={disabled}>
            <Undo2 className="w-4 h-4 mr-1" />
            {currentUrl ? 'Voltar à imagem atual' : 'Remover'}
          </Button>
        </div>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error.message}
        </p>
      )}

      <CropDialog cropper={cropper} aspect={1} areaClassName="bg-muted" />
    </div>
  );
}
