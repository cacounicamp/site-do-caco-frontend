/** Ponto que pisca: o evento está acontecendo agora. Fica parado para quem pede menos movimento. */
export function LiveDot() {
  return (
    <span aria-hidden className="relative inline-flex h-2 w-2 shrink-0">
      <span className="absolute inset-0 animate-ping rounded-full bg-current opacity-75 motion-reduce:animate-none" />
      <span className="relative h-2 w-2 rounded-full bg-current" />
    </span>
  );
}
