import { useEffect, useEffectEvent, useState } from 'react';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { Progress } from '@/shared/ui/progress';
import { useToast } from '@/shared/ui/use-toast';
import { uploadImage } from '@/shared/lib/images';

const MAX_SIZE = 5 * 1024 * 1024;

const rejection = (file: File) => {
  if (!file.type.startsWith('image/')) return 'Por favor, selecione uma imagem.';
  if (file.size > MAX_SIZE) return 'A imagem deve ter no máximo 5MB.';
  return null;
};

interface ImageUploadDialogProps {
  file: File;
  onUploaded: (url: string) => void;
  onCancel: () => void;
}

/** Envia a imagem que o editor de texto recebeu. Monte só enquanto houver uma. */
export function ImageUploadDialog({ file, onUploaded, onCancel }: ImageUploadDialogProps) {
  const { toast } = useToast();
  const [preview, setPreview] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const uploading = progress !== null;

  useEffect(() => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPreview(reader.result);
    };
    reader.readAsDataURL(file);
    return () => reader.abort();
  }, [file]);

  const fail = (description: string) => {
    toast({ variant: 'destructive', title: 'Erro no upload', description });
    onCancel();
  };

  const send = useEffectEvent(async () => {
    const problem = rejection(file);
    if (problem) return fail(problem);

    setProgress(0);
    try {
      const url = await uploadImage(file, setProgress);
      toast({ title: 'Imagem enviada' });
      onUploaded(url);
    } catch (error) {
      fail(error instanceof Error ? error.message : String(error));
    }
  });

  // A pequena espera deixa ver a prévia e dá tempo de cancelar
  useEffect(() => {
    const timer = setTimeout(() => send(), 300);
    return () => clearTimeout(timer);
  }, [file]);

  return (
    <Dialog open onOpenChange={(open) => !open && !uploading && onCancel()}>
      <DialogContent className="sm:max-w-md z-[60]">
        <DialogHeader>
          <DialogTitle>Upload de imagem</DialogTitle>
          <DialogDescription>A imagem está sendo enviada para o texto.</DialogDescription>
        </DialogHeader>

        {preview && (
          <div className="border rounded-lg p-4 bg-muted">
            <img src={preview} alt="Prévia" className="max-h-48 mx-auto rounded" />
            <p className="text-sm text-center text-muted-foreground mt-2">{file.name}</p>
          </div>
        )}

        {uploading && (
          <div role="status" className="space-y-2">
            <Progress value={progress} />
            <p className="text-sm text-center text-muted-foreground">Enviando... {progress}%</p>
          </div>
        )}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onCancel} disabled={uploading}>
            Cancelar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
