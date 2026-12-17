import * as React from 'react';
import { cn } from '@/shared/lib/utils';

const VEINS = [15, 75, 195, 255];
const PETALS = [0, 72, 144, 216, 288];

/** Uma vitória-régia com um X no meio. As cores acompanham o tema. */
function LilyPad() {
  return (
    <svg aria-hidden viewBox="0 0 40 40" className="h-9 w-9">
      <path
        d="M34.56 9.42A18 18 0 1 1 30.58 5.44L29.19 10.81Z"
        strokeWidth="1.25"
        strokeLinejoin="round"
        className="fill-rainbow-green-fill stroke-rainbow-green-ink/40 group-hover/lily:fill-rainbow-green-pastel dark:group-hover/lily:fill-rainbow-green-ink/25"
      />
      <g fill="none" strokeLinecap="round" className="stroke-rainbow-green-ink/20">
        <circle cx="20" cy="20" r="15.25" strokeDasharray="67 12.5" strokeDashoffset="-4" />
        {VEINS.map((angle) => (
          <path key={angle} d="M29.5 20H33" transform={`rotate(${angle} 20 20)`} />
        ))}
      </g>
      <path
        d="M15.5 15.5l9 9M24.5 15.5l-9 9"
        fill="none"
        strokeWidth="2.25"
        strokeLinecap="round"
        className="stroke-rainbow-green-ink"
      />
      <g transform="translate(8.5 31)">
        {PETALS.map((angle) => (
          <ellipse
            key={angle}
            cy="-2.7"
            rx="1.9"
            ry="2.9"
            transform={`rotate(${angle})`}
            strokeWidth="0.6"
            className="fill-rainbow-pink-pastel stroke-rainbow-pink-ink/40 dark:stroke-black/30"
          />
        ))}
        <circle r="1.6" className="fill-rainbow-yellow-pastel" />
      </g>
    </svg>
  );
}

/** O botão de fechar do site. Serve sozinho ou como filho de um `Close` do Radix, com `asChild`. */
const LilyClose = React.forwardRef<HTMLButtonElement, React.ComponentPropsWithoutRef<'button'>>(
  ({ className, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      aria-label="Fechar"
      className={cn(
        'group/lily flex h-10 w-10 shrink-0 items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50',
        className,
      )}
      {...props}
    >
      <LilyPad />
    </button>
  ),
);
LilyClose.displayName = 'LilyClose';

export { LilyClose };
