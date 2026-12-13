import { z } from 'zod';
import { draftDateField, requiredDateField, timeField, toTimeValue } from '@/shared/utils/dateFields';
import { combineDateAndTime } from '@/shared/utils/dates';
import type { Warning, WarningInput } from '../api/warningsApi';

const fields = z.object({
  markdownText: z.string().trim().min(1, 'O texto do aviso é obrigatório'),
  severityLevel: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
  startDate: requiredDateField('A data de início é obrigatória'),
  startTime: timeField,
  endDate: requiredDateField('A data de término é obrigatória'),
  endTime: timeField,
});

/** Valores do formulário: as datas começam vazias. */
export type WarningFormValues = z.input<typeof fields>;

// Sem hora, o aviso começa no início do primeiro dia e termina no fim do último
const startOf = (values: WarningFormValues) =>
  combineDateAndTime(values.startDate as Date, values.startTime, '00:00') as Date;
const endOf = (values: WarningFormValues) =>
  combineDateAndTime(values.endDate as Date, values.endTime, '23:59') as Date;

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

export const warningDraftSchema = fields.extend({
  markdownText: z.string(),
  startDate: draftDateField,
  startTime: z.string(),
  endDate: draftDateField,
  endTime: z.string(),
});

export function toWarningForm(warning: Warning): WarningFormValues {
  const start = new Date(warning.startsAt);
  const end = new Date(warning.expiresAt);
  return {
    markdownText: warning.markdownText,
    severityLevel: warning.severityLevel ?? 'LOW',
    startDate: start,
    startTime: toTimeValue(start),
    endDate: end,
    endTime: toTimeValue(end),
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
