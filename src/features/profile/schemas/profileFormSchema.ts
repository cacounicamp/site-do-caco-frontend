import { z } from 'zod';
import type { ProfileFormInput } from '../api/profileApi';

export const COURSES: Record<ProfileFormInput['course'], string> = {
  CIENCIAS_DA_COMPUTACAO: 'Ciências da Computação',
  ENGENHARIA_DA_COMPUTACAO: 'Engenharia da Computação',
  OUTRO: 'Outro',
};

const OLDEST_LISTED = 2018;

/** Do ano atual até 2018, e por último "Antes de 2018" (enviado como 2017). */
export const yearOptions = (current = new Date().getFullYear()) => [
  ...Array.from({ length: current - OLDEST_LISTED + 1 }, (_, i) => ({
    value: String(current - i),
    label: String(current - i),
  })),
  { value: String(OLDEST_LISTED - 1), label: `Antes de ${OLDEST_LISTED}` },
];

export const profileFormSchema = z
  .object({
    course: z.enum(Object.keys(COURSES) as [ProfileFormInput['course']], { error: 'Selecione seu curso' }),
    otherCourseName: z.string().trim().max(50, 'No máximo 50 caracteres'),
    entryYear: z.string().min(1, 'Selecione seu ano de ingresso'),
  })
  .refine((values) => values.course !== 'OUTRO' || values.otherCourseName !== '', {
    message: 'Informe o nome do curso',
    path: ['otherCourseName'],
  });

export type ProfileFormValues = z.input<typeof profileFormSchema>;

export const toProfileFormInput = ({ course, otherCourseName, entryYear }: ProfileFormValues): ProfileFormInput => ({
  course,
  ...(course === 'OUTRO' && { otherCourseName: otherCourseName.trim() }),
  entryYear: Number(entryYear),
});
