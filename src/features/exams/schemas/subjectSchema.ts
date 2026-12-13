import { z } from 'zod';

export const subjectSchema = z.object({
  subjectCode: z
    .string()
    .min(1, 'Código é obrigatório')
    .max(20, 'No máximo 20 caracteres')
    .regex(/^[A-Z0-9]+$/, 'Apenas letras maiúsculas e números'),
  name: z.string().trim().min(1, 'Nome é obrigatório').max(100, 'No máximo 100 caracteres'),
});

export type SubjectFormValues = z.input<typeof subjectSchema>;

export const subjectDraftSchema = z.object({ subjectCode: z.string(), name: z.string() });

export const emptySubjectForm: SubjectFormValues = { subjectCode: '', name: '' };

export const subjectDraftKey = (userId: string | undefined) => `subject:create:${userId}`;

export const toSubjectCode = (text: string) => text.toUpperCase().replace(/[^A-Z0-9]/g, '');
