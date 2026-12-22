import { Button } from '@/shared/ui/button';
import type { Choice } from '../../utils/submission';

/** Destaca o que precisa de atenção num campo: sugestão nova ou registro apagado depois do envio. Sem escolha, não mostra nada. */
export function SuggestionNotice({
  choice,
  creating,
  by = 'quem enviou',
  when = 'aprovar a prova',
  onUse,
}: {
  choice: Choice | null;
  /** O que será criado ao aprovar, se o campo ainda estiver como nova; senão `null`. */
  creating: string | null;
  /** Quem sugeriu, e o que o admin faz que cria: "Sugestão de {by}", "Ao {when}". */
  by?: string;
  when?: string;
  onUse: (id: string, name: string) => void;
}) {
  if (!choice || (!choice.suggested && choice.name !== null)) return null;
  return (
    <div className="space-y-2 rounded-lg border border-amber-500 bg-amber-50 p-3 text-sm dark:bg-amber-950/40">
      <p className="font-semibold">
        {choice.suggested
          ? `Sugestão de ${by}: ainda não existe no banco.`
          : 'Apagado depois de ser sugerido: escolha outra opção.'}
      </p>
      {choice.suggested && (
        <p>
          {creating
            ? `Ao ${when}, “${creating}” será criado automaticamente.`
            : 'Você escolheu outra opção, então nada novo será criado.'}
        </p>
      )}
      {choice.similar.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span>Parecidos que já existem:</span>
          {choice.similar.map((match) => (
            <Button
              key={match.id}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onUse(match.id, match.name)}
            >
              Usar {match.name}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
