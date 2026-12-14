import type { FormEvent } from 'react';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { CODE_MAX_LENGTH, CODE_MIN_LENGTH, isValidCode } from '../utils/codes';

interface ClaimCodeFormProps {
  value: string;
  onChange: (code: string) => void;
  onSubmit: (code: string) => void;
  pending: boolean;
}

export function ClaimCodeForm({ value, onChange, onSubmit, pending }: ClaimCodeFormProps) {
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (isValidCode(value) && !pending) onSubmit(value);
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-2">
      <div className="flex gap-2">
        <Input
          aria-label="Código de resgate"
          placeholder="ABC12345"
          value={value}
          onChange={(e) => onChange(e.target.value.toUpperCase().trim())}
          maxLength={CODE_MAX_LENGTH}
          disabled={pending}
          className="text-center text-lg font-mono tracking-wider"
        />
        <Button type="submit" disabled={pending || !isValidCode(value)}>
          {pending ? 'Resgatando...' : 'Resgatar'}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground text-center">
        De {CODE_MIN_LENGTH} a {CODE_MAX_LENGTH} caracteres
      </p>
    </form>
  );
}
