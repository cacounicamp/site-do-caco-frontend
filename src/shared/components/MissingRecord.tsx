import { Button } from '@/shared/ui/button';

/** No lugar de um formulário cujo registro não foi encontrado. */
export function MissingRecord({ message, onBack }: { message: string; onBack: () => void }) {
  return (
    <div className="space-y-3 py-12 text-center">
      <p role="alert" className="text-destructive">
        {message}
      </p>
      <Button type="button" variant="outline" onClick={onBack}>
        Voltar
      </Button>
    </div>
  );
}
