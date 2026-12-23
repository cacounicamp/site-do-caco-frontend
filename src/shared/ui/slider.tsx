import * as React from 'react';
import * as SliderPrimitive from '@radix-ui/react-slider';

import { cn } from '@/shared/lib/utils';

interface SliderProps extends React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root> {
  /** Para trocar as cores quando o controle fica sobre uma imagem. */
  trackClassName?: string;
  rangeClassName?: string;
  thumbClassName?: string;
}

/** Controle deslizante de um valor. O `aria-label` vai para o botão que se arrasta. */
const Slider = React.forwardRef<React.ComponentRef<typeof SliderPrimitive.Root>, SliderProps>(
  ({ className, trackClassName, rangeClassName, thumbClassName, 'aria-label': ariaLabel, ...props }, ref) => (
    <SliderPrimitive.Root
      ref={ref}
      className={cn(
        'relative flex w-full cursor-pointer touch-none select-none items-center py-1 data-[disabled]:cursor-default',
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track
        className={cn('relative h-2 w-full grow overflow-hidden rounded-full bg-secondary', trackClassName)}
      >
        <SliderPrimitive.Range className={cn('absolute h-full bg-primary', rangeClassName)} />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb
        aria-label={ariaLabel}
        className={cn(
          'block h-5 w-5 rounded-full border-2 border-primary bg-background shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50',
          thumbClassName,
        )}
      />
    </SliderPrimitive.Root>
  ),
);
Slider.displayName = SliderPrimitive.Root.displayName;

export { Slider };
