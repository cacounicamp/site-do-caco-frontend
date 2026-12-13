import { z } from 'zod';
import { COURSES, type Course } from '@/shared/utils/courses';
import type { WhatsAppGroup, WhatsAppGroupInput } from '../api/whatsappGroupsApi';

const courses = Object.keys(COURSES) as [Course, ...Course[]];

export const whatsappGroupSchema = z.object({
  // Entra em branco no formulário, mas só sai daqui com um curso escolhido
  course: z.union([z.enum(courses), z.literal('')]).pipe(z.enum(courses, { error: 'Selecione o curso' })),
  entryYear: z
    .string()
    .regex(/^\d{4}$/, 'Informe o ano com quatro dígitos')
    .refine((year) => Number(year) >= 2000 && Number(year) <= 2100, 'Ano entre 2000 e 2100'),
  whatsappLink: z
    .string()
    .trim()
    .pipe(z.url({ protocol: /^https?$/, error: 'Informe um link válido (https://...)' })),
});

/** No formulário em branco ainda não há curso escolhido. */
export type WhatsAppGroupFormValues = { course: Course | ''; entryYear: string; whatsappLink: string };

export const whatsappGroupDraftSchema = z.object({
  course: z.union([z.enum(courses), z.literal('')]),
  entryYear: z.string(),
  whatsappLink: z.string(),
});

export const whatsappGroupDraftKey = (userId: string | undefined) => `whatsapp-group:create:${userId}`;

export const emptyWhatsAppGroupForm = (year = new Date().getFullYear()): WhatsAppGroupFormValues => ({
  course: '',
  entryYear: String(year),
  whatsappLink: '',
});

export const toWhatsAppGroupForm = (group: WhatsAppGroup): WhatsAppGroupFormValues => ({
  course: group.course,
  entryYear: String(group.entryYear),
  whatsappLink: group.whatsappLink,
});

export const toWhatsAppGroupInput = ({
  course,
  entryYear,
  whatsappLink,
}: z.output<typeof whatsappGroupSchema>): WhatsAppGroupInput => ({
  course,
  entryYear: Number(entryYear),
  whatsappLink,
});
