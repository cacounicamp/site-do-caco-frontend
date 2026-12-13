import { useId } from 'react';
import { Crop, Undo2, Upload } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { useToast } from '@/shared/ui/use-toast';
import { CropDialog } from '@/shared/components/form/CropDialog';
import { useImageCropper } from '@/shared/hooks/useImageCropper';
import { cn } from '@/shared/lib/utils';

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
  const inputId = useId();
  const { toast } = useToast();
  // PNG mantém o fundo transparente
  const cropper = useImageCropper(null, { type: 'image/png', maxSize: MAX_SIDE, onCrop: onChange });

  const select = (file: File | undefined) => {
    if (!file || disabled) return;
    if (!file.type.startsWith('image/')) {
      toast({ title: 'Selecione um arquivo de imagem', variant: 'destructive' });
      return;
    }
    cropper.loadImage(file);
  };

  const source = value ? cropper.previewUrl : currentUrl;

  return (
    <div className="flex flex-col items-center gap-2">
      <label
        htmlFor={inputId}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          select(e.dataTransfer.files[0]);
        }}
        className={cn(
          'flex flex-col items-center justify-center w-64 h-64 sm:w-80 sm:h-80 border-2 border-dashed rounded-xl overflow-hidden cursor-pointer transition-colors focus-within:ring-2 focus-within:ring-primary',
          error
            ? 'border-destructive bg-destructive/5'
            : 'border-primary/30 hover:border-primary/50 hover:bg-primary/5',
        )}
      >
        {source ? (
          <img src={source ?? undefined} alt="Prévia da figurinha" className="w-full h-full object-cover" />
        ) : (
          <>
            <Upload className="w-10 h-10 text-primary mb-2" />
            <span className="text-sm font-semibold">Clique ou arraste</span>
            <span className="text-xs text-muted-foreground">PNG, JPG ou WEBP</span>
          </>
        )}
        <input
          id={inputId}
          type="file"
          accept="image/*"
          className="sr-only"
          disabled={disabled}
          onChange={(e) => {
            select(e.target.files?.[0]);
            // Permite escolher o mesmo arquivo de novo
            e.target.value = '';
          }}
        />
      </label>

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
