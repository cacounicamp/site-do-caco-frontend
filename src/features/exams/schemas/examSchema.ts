import { z } from 'zod';
import type { CreateExamInput, Exam, ExamType, UpdateExamInput } from '../api/examsApi';
import { EXAM_TYPES } from '../labels';
import { toExternalUrl } from '../utils/exams';

const examTypes = Object.keys(EXAM_TYPES) as [ExamType, ...ExamType[]];

export const examSchema = z.object({
  year: z
    .number({ error: 'Informe o ano' })
    .int('Ano inválido')
    .min(1900, 'Ano inválido')
    .max(2100, 'Ano inválido'),
  type: z.enum(examTypes),
  /** Vazio: sem professor. */
  professorId: z.string(),
  fileUrl: z.string().trim().pipe(z.url({ protocol: /^https?$/, error: 'Informe um link válido (https://...)' })),
});

export type ExamFormValues = z.input<typeof examSchema>;

export const examDraftSchema = z.object({
  year: z.number().nullable().transform((year) => year ?? Number.NaN),
  type: z.enum(examTypes),
  professorId: z.string(),
  fileUrl: z.string(),
});

export const examDraftKey = (userId: string | undefined) => `exam:create:${userId}`;

export const emptyExamForm = (): ExamFormValues => ({
  year: new Date().getFullYear(),
  type: 'P1',
  professorId: '',
  fileUrl: '',
});

export const toExamForm = (exam: Exam): ExamFormValues => ({
  year: exam.year,
  type: exam.type,
  professorId: exam.professor?.id ?? '',
  fileUrl: toExternalUrl(exam.fileUrl),
});

export const toCreateExam = ({ professorId, ...values }: ExamFormValues, subjectCode: string): CreateExamInput => ({
  ...values,
  subjectCode,
  ...(professorId && { professorId }),
});

export const toUpdateExam = ({ professorId, ...values }: ExamFormValues, exam: Exam): UpdateExamInput => ({
  ...values,
  subjectCode: exam.subject.subjectCode,
  // Sem professorId o backend mantém o atual: para tirar, é preciso pedir
  ...(professorId ? { professorId } : exam.professor && { removeProfessor: true }),
});
