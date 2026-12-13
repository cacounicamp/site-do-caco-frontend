import type { Schema } from '@/shared/types/schemas';

export type Course = Schema<'WhatsAppGroupDTO'>['course'];

export const COURSES: Record<Course, string> = {
  CIENCIAS_DA_COMPUTACAO: 'Ciências da Computação',
  ENGENHARIA_DA_COMPUTACAO: 'Engenharia da Computação',
  OUTRO: 'Outro',
};
