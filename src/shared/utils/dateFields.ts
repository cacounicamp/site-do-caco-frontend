/** Pedaços de schema para formulários com data e hora em campos separados. */
import { z } from 'zod';

export const timeField = z
  .string()
  .refine((value) => value === '' || /^([01]?\d|2[0-3]):[0-5]\d$/.test(value), 'Formato inválido. Use HH:MM');

export const requiredDateField = (message: string) =>
  z
    .date()
    .nullable()
    .refine((value) => value !== null, message);

// No rascunho as datas viram texto; a ordem importa, para `null` não virar 1970
export const draftDateField = z.union([z.null(), z.coerce.date()]);

/** `HH:MM` de uma data, no fuso do navegador. */
export const toTimeValue = (date: Date) => date.toTimeString().slice(0, 5);
