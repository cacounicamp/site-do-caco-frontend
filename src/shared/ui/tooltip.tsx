import type { ComponentPropsWithoutRef, ReactElement, ReactNode } from 'react';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';

interface TooltipProps {
  content: ReactNode;
  /** Um único elemento que aceite `ref`: botão, link ou elemento HTML. */
  children: ReactElement;
  side?: ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>['side'];
}

/** Dica ao passar o mouse ou focar. No lugar do atributo `title`. Não substitui o `aria-label`. */
export function Tooltip({ content, children, side = 'top' }: TooltipProps) {
  return (
    <TooltipPrimitive.Provider delayDuration={0}>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            side={side}
            sideOffset={6}
            collisionPadding={8}
            className="z-50 max-w-xs break-words rounded-md border bg-popover px-3 py-1.5 text-xs text-popover-foreground shadow-md"
          >
            {content}
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}
