import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { Progress } from '@/shared/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/tabs';
import type { Sticker } from '../../api/stickersApi';
import { useGenerateCodes, useStickerCodes } from '../../hooks/useStickers';
import { ExistingCodes } from './ExistingCodes';
import { GenerateCodes } from './GenerateCodes';
import { usePdfExport } from './usePdfExport';

interface CodesDialogProps {
  sticker: Sticker;
  onClose: () => void;
}

/** Monte só enquanto aberto, para cada figurinha começar do zero. */
export function CodesDialog({ sticker, onClose }: CodesDialogProps) {
  const codes = useStickerCodes(sticker.id);
  const generate = useGenerateCodes(sticker.id);
  const { progress, exportPdf } = usePdfExport(sticker.name);
  const exporting = progress !== null;
  // Sem escolha: abre nos existentes, se houver
  const [chosenTab, setTab] = useState<string | null>(null);
  const tab = chosenTab ?? (codes.data?.length === 0 ? 'generate' : 'view');

  return (
    <Dialog open onOpenChange={(open) => !open && !exporting && onClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto w-[95vw]">
        <DialogHeader>
          <DialogTitle>Códigos de Resgate</DialogTitle>
          <DialogDescription>Figurinha: {sticker.name}</DialogDescription>
        </DialogHeader>

        {exporting && (
          <div role="status" className="space-y-2">
            <p className="text-sm text-muted-foreground">Gerando PDF... {progress}%</p>
            <Progress value={progress} />
          </div>
        )}

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="view">Existentes{codes.data?.length ? ` (${codes.data.length})` : ''}</TabsTrigger>
            <TabsTrigger value="generate">Gerar</TabsTrigger>
          </TabsList>
          <TabsContent value="view" className="mt-4">
            <ExistingCodes query={codes} onExport={exportPdf} exporting={exporting} />
          </TabsContent>
          {/* Fica montado para o lote gerado não sumir ao trocar de aba */}
          <TabsContent value="generate" forceMount className="mt-4 data-[state=inactive]:hidden">
            <GenerateCodes
              mutation={generate}
              onGenerate={(input) => {
                setTab('generate');
                generate.mutate(input);
              }}
              onExport={exportPdf}
              exporting={exporting}
            />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
