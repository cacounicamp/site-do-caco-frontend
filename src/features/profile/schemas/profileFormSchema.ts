import { z } from 'zod';
import { COURSES } from '@/shared/utils/courses';
import type { ProfileFormInput } from '../api/profileApi';

const OLDEST_LISTED = 2018;
// O `as` é porque Object.keys devolve string[]
const courses = Object.keys(COURSES) as [ProfileFormInput['course']];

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
    // '' é o "nada escolhido" do formulário; só passa daqui um curso de verdade
    course: z.union([z.enum(courses), z.literal('')]).pipe(z.enum(courses, { error: 'Selecione seu curso' })),
    otherCourseName: z.string().trim().max(50, 'No máximo 50 caracteres'),
    entryYear: z.string().min(1, 'Selecione seu ano de ingresso'),
  })
  .refine((values) => values.course !== 'OUTRO' || values.otherCourseName !== '', {
    message: 'Informe o nome do curso',
    path: ['otherCourseName'],
  });

export const emptyProfileForm: z.input<typeof profileFormSchema> = {
  course: '',
  otherCourseName: '',
  entryYear: '',
};

/** Os valores já validados. */
export type ProfileFormValues = z.output<typeof profileFormSchema>;

export const toProfileFormInput = ({ course, otherCourseName, entryYear }: ProfileFormValues): ProfileFormInput => ({
  course,
  ...(course === 'OUTRO' && { otherCourseName: otherCourseName.trim() }),
  entryYear: Number(entryYear),
});
