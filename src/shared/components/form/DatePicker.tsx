import { Button } from '@/shared/ui/button';
import { Calendar } from '@/shared/ui/calendar';
import { Label } from '@/shared/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/shared/ui/sheet';
import { Calendar as CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { useId, useState } from 'react';
import { ptBR } from 'date-fns/locale';
import { useIsMobile } from '@/shared/hooks/useMediaQuery';
import { cn } from '@/shared/lib/utils';

interface DatePickerProps {
  value: Date | null | undefined;
  onChange: (date: Date | undefined) => void;
  error?: string;
  label?: string;
  placeholder?: string;
}

/** No celular o calendário sobe de baixo, com os dias maiores; no computador abre centralizado no campo. */
export function DatePicker({ value, onChange, error, label, placeholder = 'Selecione uma data' }: DatePickerProps) {
  const triggerId = useId();
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);

  const trigger = (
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
  );

  const calendar = (
    <Calendar
      mode="single"
      locale={ptBR}
      selected={value ?? undefined}
      defaultMonth={value ?? undefined}
      onSelect={(date) => {
        onChange(date);
        setOpen(false);
      }}
      autoFocus
      className={isMobile ? 'mx-auto bg-transparent [--cell-size:2.75rem]' : undefined}
    />
  );

  return (
    <div>
      {label && (
        <Label htmlFor={triggerId} className="mb-2 flex items-center gap-2">
          {label}
        </Label>
      )}
      {isMobile ? (
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>{trigger}</SheetTrigger>
          <SheetContent
            side="bottom"
            aria-describedby={undefined}
            className="rounded-t-2xl px-2 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-6"
          >
            <SheetHeader className="mb-2 px-3 text-left">
              <SheetTitle>{label?.replace(/\s*\*$/, '') ?? placeholder}</SheetTitle>
            </SheetHeader>
            {calendar}
          </SheetContent>
        </Sheet>
      ) : (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>{trigger}</PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="center" collisionPadding={12}>
            {calendar}
          </PopoverContent>
        </Popover>
      )}
      {error && <p className="mt-1 text-sm text-destructive">{error}</p>}
    </div>
  );
}
