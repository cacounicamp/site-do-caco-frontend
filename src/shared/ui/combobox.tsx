import { useCallback, useState, type KeyboardEvent, type ReactNode, type UIEvent } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { Input } from '@/shared/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover';
import { focusPanel } from '@/shared/lib/focus';
import { cn } from '@/shared/lib/utils';

export interface ComboboxOption {
  id: string;
  name: string;
}

interface ComboboxProps<T extends ComboboxOption> {
  id?: string;
  /** A opção escolhida, mesmo que não esteja em `options` no momento. */
  selected?: T | null;
  options: T[];
  /** Texto do botão sem nada escolhido. */
  placeholder: string;
  search: string;
  onSearchChange: (search: string) => void;
  searchLabel: string;
  /** A lista fecha depois da escolha. */
  onSelect: (option: T) => void;
  /** Se vier, mostra um X para desfazer a escolha. */
  onClear?: () => void;
  clearLabel?: string;
  /** Carregando, erro ou lista vazia: aparece no lugar das opções. */
  status?: ReactNode;
  /** Aparece depois das opções, mesmo com a lista vazia. `close` fecha a lista. */
  footer?: ReactNode | ((close: () => void) => ReactNode);
  /** Botão extra sob a busca (ex.: cadastrar). `close` fecha a lista. */
  action?: (close: () => void) => ReactNode;
  /** Botões ao lado de cada opção (ex.: editar e excluir). */
  optionActions?: (option: T, close: () => void) => ReactNode;
  onEndReached?: () => void;
  onOpenChange?: (open: boolean) => void;
  /** Necessário dentro de um diálogo, senão a lista não rola. */
  modal?: boolean;
}

/**
 * Lista com busca. A busca é controlada por quem usa: filtre ali (ou no backend) e passe o
 * resultado em `options`. As setas percorrem as opções.
 */
export function Combobox<T extends ComboboxOption>({
  id,
  selected,
  options,
  placeholder,
  search,
  onSearchChange,
  searchLabel,
  onSelect,
  onClear,
  clearLabel,
  status,
  footer,
  action,
  optionActions,
  onEndReached,
  onOpenChange,
  modal,
}: ComboboxProps<T>) {
  const [open, setOpen] = useState(false);

  const changeOpen = (next: boolean) => {
    setOpen(next);
    onOpenChange?.(next);
  };
  const close = () => changeOpen(false);

  const moveFocus = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[data-search], [data-option]'));
    const current = items.indexOf(document.activeElement as HTMLElement);
    items[current + (event.key === 'ArrowDown' ? 1 : -1)]?.focus();
  };

  // A opção escolhida aparece no meio da lista ao abrir, mesmo no fim de uma lista comprida
  const showSelected = useCallback((option: HTMLButtonElement | null) => {
    const list = option?.closest('ul');
    if (!option || !list) return;
    const offset = option.getBoundingClientRect().top - list.getBoundingClientRect().top;
    list.scrollTop += offset - (list.clientHeight - option.clientHeight) / 2;
  }, []);

  const loadOnBottom = (event: UIEvent<HTMLUListElement>) => {
    const list = event.currentTarget;
    if (list.scrollTop + list.clientHeight >= list.scrollHeight - 24) onEndReached?.();
  };

  return (
    <div className="flex items-center gap-1">
      <Popover modal={modal} open={open} onOpenChange={changeOpen}>
        <PopoverTrigger
          id={id}
          className="flex h-10 min-w-0 flex-1 items-center justify-between gap-2 rounded-md border border-input bg-background px-3 text-sm hover:bg-accent focus-visible:border-ring/50 focus-visible:outline-none"
        >
          <span className={cn('truncate', !selected && 'text-muted-foreground')}>{selected?.name ?? placeholder}</span>
          <ChevronDown className={cn('h-4 w-4 shrink-0 opacity-50', open && 'rotate-180')} />
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="w-[var(--radix-popover-trigger-width)] p-0"
          onKeyDown={moveFocus}
          // Só com teclado físico a busca já abre focada; no toque, o teclado virtual cobriria a lista
          onOpenAutoFocus={focusPanel}
        >
          <div className="space-y-2 border-b p-2">
            <Input
              data-search
              aria-label={searchLabel}
              placeholder={`${searchLabel}...`}
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="h-8"
            />
            {action?.(close)}
          </div>
          <ul className="max-h-48 overflow-y-auto py-1" onScroll={loadOnBottom}>
            {status ? (
              <li className="px-3 py-2 text-center text-sm text-muted-foreground">{status}</li>
            ) : (
              options.map((option) => (
                <li
                  key={option.id}
                  className={cn(
                    'flex items-center gap-1 px-2 hover:bg-accent',
                    selected?.id === option.id && 'bg-accent font-medium',
                  )}
                >
                  <button
                    ref={selected?.id === option.id ? showSelected : undefined}
                    type="button"
                    data-option
                    aria-pressed={selected?.id === option.id}
                    className="flex-1 truncate rounded-sm px-1 py-1.5 text-left text-sm"
                    onClick={() => {
                      onSelect(option);
                      close();
                    }}
                  >
                    {option.name}
                  </button>
                  {optionActions?.(option, close)}
                </li>
              ))
            )}
            {footer && (
              <li className="px-3 py-2 text-center text-sm text-muted-foreground">
                {typeof footer === 'function' ? footer(close) : footer}
              </li>
            )}
          </ul>
        </PopoverContent>
      </Popover>
      {onClear && selected && (
        <button
          type="button"
          onClick={onClear}
          aria-label={clearLabel}
          className="rounded p-1 text-muted-foreground hover:bg-muted"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
