import { z } from 'zod';

export const examTypeSchema = z.object({
  name: z.string().trim().min(1, 'Nome é obrigatório').max(60, 'Máximo de 60 caracteres'),
});

export type ExamTypeFormValues = z.input<typeof examTypeSchema>;
