import type { ExamType } from './api/examsApi';

export const EXAM_TYPES: Record<ExamType, { label: string; rgb: string; badge: string; stripe: string }> = {
  P1: { label: 'P1', rgb: '37, 99, 235', badge: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300', stripe: 'bg-blue-100 dark:bg-blue-900' },
  P2: { label: 'P2', rgb: '5, 150, 105', badge: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300', stripe: 'bg-green-100 dark:bg-green-900' },
  P3: { label: 'P3', rgb: '124, 58, 237', badge: 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300', stripe: 'bg-purple-100 dark:bg-purple-900' },
  EXAME: { label: 'Exame', rgb: '220, 38, 38', badge: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300', stripe: 'bg-red-100 dark:bg-red-900' },
  TESTINHO: { label: 'Testinho', rgb: '14, 116, 144', badge: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900 dark:text-cyan-300', stripe: 'bg-cyan-100 dark:bg-cyan-900' },
  SUB: { label: 'Sub', rgb: '234, 88, 12', badge: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300', stripe: 'bg-orange-100 dark:bg-orange-900' },
  OUTROS: { label: 'Outros', rgb: '75, 85, 99', badge: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300', stripe: 'bg-gray-100 dark:bg-gray-700' },
};
