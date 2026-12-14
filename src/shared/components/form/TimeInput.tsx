import { useId, type ChangeEvent, FocusEvent, KeyboardEvent } from 'react';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';

interface TimeInputProps {
  value: string;
  onChange: (value: string) => void;
  onError?: (message: string | null) => void;
  error?: string;
  placeholder?: string;
  label?: string;
}

export function TimeInput({ value, onChange, onError, error, placeholder = '00:00', label }: TimeInputProps) {
  const inputId = useId();

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && e.currentTarget.selectionStart === 3 && value.length === 3) {
      e.preventDefault();
      onChange(value.slice(0, 2));
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    let newValue = e.target.value.replace(/[^0-9]/g, '');

    if (newValue.length === 0) {
      onChange('');
      return;
    }

    if (newValue.length >= 2) {
      newValue = newValue.slice(0, 2) + ':' + newValue.slice(2, 4);
    }

    if (newValue.length <= 5) {
      onChange(newValue);
    }
  };

  const handleBlur = (e: FocusEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val && !/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(val)) {
      if (onError) onError('Formato inválido. Use HH:MM (ex: 09:30)');
    } else {
      if (onError) onError(null);
    }
  };

  return (
    <div>
      {label && (
        <Label htmlFor={inputId} className="mb-2 block">
          {label}
        </Label>
      )}
      <Input
        id={inputId}
        type="text"
        inputMode="numeric"
        value={value}
        onKeyDown={handleKeyDown}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder={placeholder}
        maxLength={5}
        className={error ? 'border-destructive' : ''}
      />
      {error && <p className="mt-1 text-sm text-destructive">{error}</p>}
      <p className="mt-1 text-xs text-muted-foreground">Deixe vazio para {placeholder}. Formato: HH:MM</p>
    </div>
  );
}
