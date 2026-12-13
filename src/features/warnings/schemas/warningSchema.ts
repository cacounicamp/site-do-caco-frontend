import { z } from 'zod';
import { combineDateAndTime } from '@/shared/utils/helpers';
import type { Warning, WarningInput } from '../api/warningsApi';

const time = z
  .string()
  .refine((value) => value === '' || /^([01]?\d|2[0-3]):[0-5]\d$/.test(value), 'Formato inválido. Use HH:MM');

const requiredDate = (message: string) =>
  z
    .date()
    .nullable()
    .refine((value) => value !== null, message);

const fields = z.object({
  markdownText: z.string().trim().min(1, 'O texto do aviso é obrigatório'),
  severityLevel: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
  startDate: requiredDate('A data de início é obrigatória'),
  startTime: time,
  endDate: requiredDate('A data de término é obrigatória'),
  endTime: time,
});

/** Valores do formulário: as datas começam vazias. */
export type WarningFormValues = z.input<typeof fields>;

// Sem hora, o aviso começa no início do primeiro dia e termina no fim do último
const startOf = (values: WarningFormValues) => combineDateAndTime(values.startDate as Date, values.startTime, '00:00') as Date;
const endOf = (values: WarningFormValues) => combineDateAndTime(values.endDate as Date, values.endTime, '23:59') as Date;

export const warningSchema = fields.refine(
  (values) => !values.startDate || !values.endDate || endOf(values) > startOf(values),
  { path: ['endDate'], message: 'A data de término deve ser posterior à data de início' },
);

export const emptyWarningForm: WarningFormValues = {
  markdownText: '',
  severityLevel: 'LOW',
  startDate: null,
  startTime: '',
  endDate: null,
  endTime: '',
};

// No rascunho as datas viram texto; a ordem importa, para `null` não virar 1970
const draftDate = z.union([z.null(), z.coerce.date()]);

export const warningDraftSchema = fields.extend({
  markdownText: z.string(),
  startDate: draftDate,
  startTime: z.string(),
  endDate: draftDate,
  endTime: z.string(),
});

const toTime = (date: Date) => date.toTimeString().slice(0, 5);

export function toWarningForm(warning: Warning): WarningFormValues {
  const start = new Date(warning.startsAt);
  const end = new Date(warning.expiresAt);
  return {
    markdownText: warning.markdownText,
    severityLevel: warning.severityLevel ?? 'LOW',
    startDate: start,
    startTime: toTime(start),
    endDate: end,
    endTime: toTime(end),
  };
}

/** Só chame com valores já aprovados por `warningSchema`. */
export function toWarningInput(values: WarningFormValues): WarningInput {
  return {
    markdownText: values.markdownText,
    severityLevel: values.severityLevel,
    startsAt: startOf(values).toISOString(),
    expiresAt: endOf(values).toISOString(),
  };
}
