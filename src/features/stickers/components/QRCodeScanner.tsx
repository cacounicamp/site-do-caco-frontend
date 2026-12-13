import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Button } from '@/shared/ui/button';
import { Alert, AlertDescription } from '@/shared/ui/alert';
import { X, Camera, AlertCircle } from 'lucide-react';
import jsQR from 'jsqr';

const CAMERA_ERRORS: Record<string, string> = {
  NotAllowedError: 'Permissão da câmera negada. Ative a câmera e tente novamente.',
  NotFoundError: 'Nenhuma câmera foi encontrada neste dispositivo.',
  NotReadableError: 'A câmera está em uso por outro aplicativo.',
};

interface QRCodeScannerProps {
  onScan: (text: string) => void;
  onClose: () => void;
}

/** Lê um QR Code pela câmera. A câmera é desligada quando o componente sai da tela. */
export function QRCodeScanner({ onScan, onClose }: QRCodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  const handleScan = useEffectEvent((text: string) => onScan(text));

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;
    const canvas = document.createElement('canvas');
    let stream: MediaStream | null = null;
    let frame = 0;
    let cancelled = false;

    const stop = () => {
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((track) => track.stop());
    };

    const scan = () => {
      if (video.readyState === video.HAVE_ENOUGH_DATA) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const context = canvas.getContext('2d', { willReadFrequently: true });
        if (!context) return;
        context.drawImage(video, 0, 0);
        const { data, width, height } = context.getImageData(0, 0, canvas.width, canvas.height);
        const found = jsQR(data, width, height);
        if (found) {
          stop();
          handleScan(found.data);
          return;
        }
      }
      frame = requestAnimationFrame(scan);
    };

    const start = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          setError('Seu navegador não suporta acesso à câmera.');
          return;
        }
        // Câmera traseira no celular
        const opened = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        // A permissão pode chegar depois de o scanner ter sido fechado
        if (cancelled) {
          opened.getTracks().forEach((track) => track.stop());
          return;
        }
        stream = opened;
        video.srcObject = stream;
        await video.play();
        if (!cancelled) frame = requestAnimationFrame(scan);
      } catch (err) {
        const name = err instanceof Error ? err.name : '';
        if (cancelled || name === 'AbortError') return;
        setError(CAMERA_ERRORS[name] ?? 'Não foi possível acessar a câmera. Verifique as permissões.');
      }
    };

    start();
    return () => {
      cancelled = true;
      stop();
    };
  }, []);

  return (
    <Card className="border-2">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <div className="flex items-center gap-2">
          <Camera className="w-5 h-5 text-primary" />
          <CardTitle className="text-lg">Escanear QR Code</CardTitle>
        </div>
        <Button variant="ghost" size="sm" aria-label="Fechar câmera" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </CardHeader>

      <CardContent className="space-y-4">
        {error ? (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : (
          <>
            <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-black">
              <video ref={videoRef} muted className="w-full h-full object-cover" playsInline />
              {/* Overlay de scan */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-64 h-64 border-2 border-primary rounded-lg">
                  <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-primary rounded-tl-lg"></div>
                  <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-primary rounded-tr-lg"></div>
                  <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-primary rounded-bl-lg"></div>
                  <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-primary rounded-br-lg"></div>
                </div>
              </div>
            </div>

            <p className="text-sm text-center text-muted-foreground">Posicione o QR Code dentro do quadrado</p>
          </>
        )}

        <Button variant="outline" onClick={onClose} className="w-full">
          Cancelar
        </Button>
      </CardContent>
    </Card>
  );
}
