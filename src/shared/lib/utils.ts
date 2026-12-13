import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Do código "Incorporar um mapa" fica só o link; outros textos voltam como vieram. */
export function extractUrlFromIframe(input: string): string {
  if (!input.includes('<iframe')) return input;
  return input.match(/src="([^"]+)"/)?.[1] ?? input;
}
