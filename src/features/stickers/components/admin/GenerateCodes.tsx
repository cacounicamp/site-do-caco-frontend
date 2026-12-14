import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FileDown, Gift, Loader2 } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { Switch } from '@/shared/ui/switch';
import { DateField } from '@/shared/components/form/FormDateFields';
import type { CodeBatchInput } from '../../api/stickersApi';
import type { useGenerateCodes } from '../../hooks/useStickers';
import { codeSchema } from '../../schemas/codeSchema';
import { toExpiration } from '../../utils/codes';
import { CopyCodeButton } from './CopyCodeButton';

interface GenerateCodesProps {
  mutation: ReturnType<typeof useGenerateCodes>;
  onGenerate: (input: CodeBatchInput) => void;
  onExport: (codes: string[]) => void;
  exporting: boolean;
}

/** `mutation` é o resultado de `useGenerateCodes`: depois de gerar, mostra o lote. */
export function GenerateCodes({ mutation, onGenerate, onExport, exporting }: GenerateCodesProps) {
  const { register, control, handleSubmit, formState } = useForm({
    resolver: zodResolver(codeSchema),
    defaultValues: { quantity: 10, oneTimeUse: true, expiresAt: null },
  });

  const submit = handleSubmit(({ quantity, oneTimeUse, expiresAt }) =>
    onGenerate({ quantity, oneTimeUse, expiresAt: expiresAt ? toExpiration(expiresAt) : undefined }),
  );

  if (mutation.data) {
    const { codes } = mutation.data;
    return (
      <div className="space-y-4">
        <p role="status" className="rounded-lg border p-3 text-sm font-medium">
          {codes.length} código(s) gerado(s)
        </p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto">
          {codes.map((code) => (
            <li key={code} className="flex">
              <CopyCodeButton code={code} />
            </li>
          ))}
        </ul>
        <div className="flex flex-col sm:flex-row gap-2 justify-end">
          <Button type="button" variant="ghost" onClick={() => mutation.reset()}>
            Gerar mais
          </Button>
          <Button type="button" variant="outline" onClick={() => onExport(codes)} disabled={exporting}>
            <FileDown className="h-4 w-4 mr-2" /> Exportar PDF
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="quantity">Quantidade de códigos</Label>
        <Input id="quantity" type="number" min="1" max="500" {...register('quantity', { valueAsNumber: true })} />
        <p className="text-xs text-muted-foreground">Máximo: 500 códigos por lote</p>
        {formState.errors.quantity && (
          <p role="alert" className="text-sm text-destructive">
            {formState.errors.quantity.message}
          </p>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 p-3 rounded-lg border">
        <div className="space-y-0.5">
          <Label htmlFor="one-time">Uso único</Label>
          <p className="text-xs text-muted-foreground">Cada código pode ser resgatado apenas uma vez</p>
        </div>
        <Controller
          name="oneTimeUse"
          control={control}
          render={({ field }) => <Switch id="one-time" checked={field.value} onCheckedChange={field.onChange} />}
        />
      </div>

      <div className="space-y-2">
        <DateField control={control} name="expiresAt" label="Válido até (opcional)" />
        <p className="text-xs text-muted-foreground">Vale até o fim do dia. Em branco, não expira.</p>
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Gift className="h-4 w-4" />}
          {mutation.isPending ? 'Gerando...' : 'Gerar Códigos'}
        </Button>
      </div>
    </form>
  );
}
