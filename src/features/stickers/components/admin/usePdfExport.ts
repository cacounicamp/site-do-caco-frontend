import { useState } from 'react';
import { useToast } from '@/shared/ui/use-toast';
import { generateQRCodesPDF } from '../../utils/qrCodePdf';

/** `progress` é `null` quando não há exportação em andamento. */
export function usePdfExport(stickerName: string) {
  const { toast } = useToast();
  const [progress, setProgress] = useState<number | null>(null);

  const exportPdf = async (codes: string[]) => {
    setProgress(0);
    try {
      await generateQRCodesPDF(codes, stickerName, setProgress);
    } catch (error) {
      console.error('Erro ao exportar PDF:', error);
      toast({
        title: 'Erro ao gerar PDF',
        description: 'Não foi possível exportar os códigos.',
        variant: 'destructive',
      });
    } finally {
      setProgress(null);
    }
  };

  return { progress, exportPdf };
}
