import { FileDown } from 'lucide-react';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Spinner } from '@/shared/components/Spinner';
import type { useStickerCodes } from '../../hooks/useStickers';
import { codeStatus, type CodeStatus } from '../../utils/codes';
import { CopyCodeButton } from './CopyCodeButton';

const STATUS: Record<CodeStatus, { label: string; variant: 'outline' | 'default' | 'secondary' }> = {
  available: { label: 'Disponível', variant: 'outline' },
  used: { label: 'Resgatado', variant: 'default' },
  expired: { label: 'Expirado', variant: 'secondary' },
};

interface ExistingCodesProps {
  query: ReturnType<typeof useStickerCodes>;
  onExport: (codes: string[]) => void;
  exporting: boolean;
}

/** `query` é o resultado de `useStickerCodes`. */
export function ExistingCodes({ query, onExport, exporting }: ExistingCodesProps) {
  const { data, error } = query;

  if (error && !data)
    return (
      <p role="alert" className="py-8 text-center text-destructive">
        Erro ao carregar códigos: {error.message}
      </p>
    );
  if (!data) return <Spinner />;
  if (data.length === 0) return <p className="py-12 text-center text-muted-foreground">Nenhum código gerado ainda</p>;

  const codes = data.map((code) => ({ ...code, status: codeStatus(code) }));
  const available = codes.filter((code) => code.status === 'available').map((code) => code.code);

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {codes.length} código(s): {available.length} disponível(is), {codes.filter((c) => c.status === 'used').length}{' '}
        resgatado(s), {codes.filter((c) => c.status === 'expired').length} expirado(s)
      </p>

      <ul className="space-y-2 max-h-96 overflow-y-auto">
        {codes.map(({ code, status, oneTimeUse, expiresAt }) => (
          <li key={code} className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-lg border">
            <CopyCodeButton code={code} />
            <span className="flex items-center gap-2 text-xs text-muted-foreground">
              {oneTimeUse ? 'Uso único' : 'Uso múltiplo'}
              {expiresAt && ` · até ${new Date(expiresAt).toLocaleDateString('pt-BR')}`}
              <Badge variant={STATUS[status].variant}>{STATUS[status].label}</Badge>
            </span>
          </li>
        ))}
      </ul>

      <div className="flex justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={() => onExport(available)}
          disabled={available.length === 0 || exporting}
        >
          <FileDown className="h-4 w-4 mr-2" /> Exportar disponíveis em PDF
        </Button>
      </div>
    </div>
  );
}
