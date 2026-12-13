import { z } from 'zod';
import { draftDateField, requiredDateField, timeField, toTimeValue } from '@/shared/utils/dateFields';
import { combineDateAndTime, toLocalISOString } from '@/shared/utils/dates';
import type { EventDetail } from '../api/eventsApi';

const fields = z.object({
  title: z.string().trim().min(1, 'O título é obrigatório'),
  slug: z.string().min(1, 'O slug é obrigatório'),
  description: z.string().trim().min(1, 'A descrição é obrigatória'),
  startDate: requiredDateField('Data de início obrigatória'),
  startTime: timeField,
  differentDay: z.boolean(),
  endDate: z.date().nullable(),
  endTime: timeField,
  locationId: z.string(),
  type: z.enum(['CACO', 'IC', 'FERIADO']),
  importance: z.enum(['MAJOR', 'MINOR']),
  status: z.enum(['SCHEDULED', 'HAPPENING', 'ENDED']),
});

/** Valores do formulário: as datas começam vazias. */
export type EventFormValues = z.input<typeof fields>;

// Sem hora, o evento começa à meia-noite e termina no fim do dia
const startOf = (values: EventFormValues) =>
  combineDateAndTime(values.startDate as Date, values.startTime, '00:00') as Date;
const endOf = (values: EventFormValues) =>
  combineDateAndTime(
    (values.differentDay ? values.endDate : values.startDate) as Date,
    values.endTime,
    '23:59',
  ) as Date;

export const eventSchema = fields.superRefine((values, ctx) => {
  if (values.differentDay && !values.endDate) {
    ctx.addIssue({ code: 'custom', path: ['endDate'], message: 'Data de término obrigatória' });
    return;
  }
  if (values.startDate && endOf(values) <= startOf(values)) {
    ctx.addIssue({
      code: 'custom',
      path: [values.differentDay ? 'endDate' : 'endTime'],
      message: 'O término deve ser posterior ao início',
    });
  }
});

export const eventDraftKey = (userId: string | undefined) => `event:create:${userId}`;

export const emptyEventForm: EventFormValues = {
  title: '',
  slug: '',
  description: '',
  startDate: null,
  startTime: '',
  differentDay: false,
  endDate: null,
  endTime: '',
  locationId: '',
  type: 'CACO',
  importance: 'MINOR',
  status: 'SCHEDULED',
};

export const eventDraftSchema = fields.extend({
  title: z.string(),
  slug: z.string(),
  description: z.string(),
  startDate: draftDateField,
  startTime: z.string(),
  endDate: draftDateField,
  endTime: z.string(),
});

export function toEventForm(event: EventDetail): EventFormValues {
  const start = new Date(event.startDate);
  const end = new Date(event.endDate);
  return {
    title: event.title,
    slug: event.slug,
    description: event.description,
    startDate: start,
    startTime: toTimeValue(start),
    differentDay: start.toDateString() !== end.toDateString(),
    endDate: end,
    endTime: toTimeValue(end),
    locationId: event.location?.id ?? '',
    type: event.type,
    importance: event.importance,
    status: event.status,
  };
}

/**
 * Só chame com valores já aprovados por `eventSchema`. O backend guarda as datas
 * sem fuso, por isso elas vão no horário local.
 */
export function toEventFormData(
  values: EventFormValues,
  cover: { file: File | null; removed: boolean },
  isUpdate: boolean,
) {
  const data = new FormData();
  data.append('title', values.title);
  data.append('slug', values.slug);
  data.append('description', values.description);
  data.append('startDate', toLocalISOString(startOf(values)) as string);
  data.append('endDate', toLocalISOString(endOf(values)) as string);
  data.append('type', values.type);
  data.append('importance', values.importance);

  // Omitir o local na edição mantém o atual
  if (values.locationId) data.append('locationId', values.locationId);
  else if (isUpdate) data.append('removeLocation', 'true');

  if (isUpdate) {
    data.append('status', values.status);
    data.append('removeCoverImage', String(cover.removed));
  }
  if (cover.file) data.append('coverImage', cover.file);
  return data;
}
