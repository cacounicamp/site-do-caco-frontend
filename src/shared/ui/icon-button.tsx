import { forwardRef } from 'react';
import { Button, type ButtonProps } from '@/shared/ui/button';
import { Tooltip } from '@/shared/ui/tooltip';
import { cn } from '@/shared/lib/utils';

interface IconButtonProps extends Omit<ButtonProps, 'aria-label' | 'size'> {
  /** Vira o `aria-label` e a dica: o botão não tem texto. */
  label: string;
}

/** Botão só com ícone, para ações conhecidas: compartilhar, editar, excluir, ver no site. */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ label, variant = 'ghost', className, ...props }, ref) => (
    <Tooltip content={label}>
      <Button
        ref={ref}
        type={props.asChild ? undefined : 'button'}
        variant={variant}
        size="icon"
        aria-label={label}
        className={cn('shrink-0 max-md:h-11 max-md:w-11', className)}
        {...props}
      />
    </Tooltip>
  ),
);
IconButton.displayName = 'IconButton';
