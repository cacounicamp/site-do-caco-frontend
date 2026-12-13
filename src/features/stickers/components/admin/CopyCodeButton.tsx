import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useToast } from '@/shared/ui/use-toast';

/** O código inteiro é clicável. */
export function CopyCodeButton({ code }: { code: string }) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ title: 'Não foi possível copiar o código', variant: 'destructive' });
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copiar código ${code}`}
      className="flex items-center gap-2 min-w-0 rounded-md px-2 py-1 hover:bg-muted"
    >
      <code className="text-sm font-mono font-semibold truncate">{code}</code>
      {copied ? (
        <Check className="h-4 w-4 text-green-600 shrink-0" />
      ) : (
        <Copy className="h-4 w-4 text-muted-foreground shrink-0" />
      )}
    </button>
  );
}
