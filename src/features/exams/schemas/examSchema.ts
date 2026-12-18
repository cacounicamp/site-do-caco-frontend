import { z } from 'zod';
import type { CreateExamInput, Exam, UpdateExamInput } from '../api/examsApi';
import { toExternalUrl } from '../utils/exams';

export const examSchema = z.object({
  /** Vazio: ano desconhecido. */
  year: z
    .number({ error: 'Ano inválido' })
    .int('Ano inválido')
    .min(1900, 'Ano inválido')
    .max(2100, 'Ano inválido')
    .nullable(),
  typeId: z.string().min(1, 'Escolha o tipo'),
  /** Vazio: sem professor. */
  professorId: z.string(),
  fileUrl: z
    .string()
    .trim()
    .pipe(z.url({ protocol: /^https?$/, error: 'Informe um link válido (https://...)' })),
});

export type ExamFormValues = z.input<typeof examSchema>;

export const examDraftSchema = z.object({
  year: z.number().nullable(),
  typeId: z.string().default(''),
  professorId: z.string(),
  fileUrl: z.string(),
});

export const examDraftKey = (userId: string | undefined) => `exam:create:${userId}`;

export const emptyExamForm = (): ExamFormValues => ({
  year: null,
  typeId: '',
  professorId: '',
  fileUrl: '',
});

export const toExamForm = (exam: Exam): ExamFormValues => ({
  year: exam.year,
  typeId: exam.type.id,
  professorId: exam.professor?.id ?? '',
  fileUrl: toExternalUrl(exam.fileUrl),
});

export const toCreateExam = (
  { professorId, year, ...values }: ExamFormValues,
  subjectCode: string,
): CreateExamInput => ({
  ...values,
  subjectCode,
  ...(year !== null && { year }),
  ...(professorId && { professorId }),
});

export const toUpdateExam = ({ professorId, year, ...values }: ExamFormValues, exam: Exam): UpdateExamInput => ({
  ...values,
  subjectCode: exam.subject.subjectCode,
  // Sem year o backend mantém o atual: para tirar, é preciso pedir
  ...(year !== null ? { year } : exam.year !== null && { removeYear: true }),
  // Sem professorId o backend mantém o atual: para tirar, é preciso pedir
  ...(professorId ? { professorId } : exam.professor && { removeProfessor: true }),
});
