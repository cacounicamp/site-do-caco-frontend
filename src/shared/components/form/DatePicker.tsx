import { Button } from '@/shared/ui/button';
import { Calendar } from '@/shared/ui/calendar';
import { Label } from '@/shared/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover';
import { Calendar as CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { useId } from 'react';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/shared/lib/utils';

interface DatePickerProps {
  value: Date | null | undefined;
  onChange: (date: Date | undefined) => void;
  error?: string;
  label?: string;
  placeholder?: string;
}

export function DatePicker({ value, onChange, error, label, placeholder = 'Selecione uma data' }: DatePickerProps) {
  const triggerId = useId();

  return (
    <div>
      {label && (
        <Label htmlFor={triggerId} className="mb-2 flex items-center gap-2">
          {label}
        </Label>
      )}
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id={triggerId}
            type="button"
            variant="outline"
            className={cn(
              'h-10 w-full justify-start text-left font-normal',
              !value && 'text-muted-foreground',
              error && 'border-destructive',
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {value ? format(value, 'PPP', { locale: ptBR }) : <span>{placeholder}</span>}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={value ?? undefined}
            defaultMonth={value ?? undefined}
            onSelect={onChange}
            autoFocus
          />
        </PopoverContent>
      </Popover>
      {error && <p className="mt-1 text-sm text-destructive">{error}</p>}
    </div>
  );
}
