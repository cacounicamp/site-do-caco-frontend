import type { ExamType } from './api/examsApi';

interface ExamTypeStyle {
  rgb: string;
  badge: string;
  stripe: string;
}

// Classes por extenso: o Tailwind só gera as que aparecem no código
const BLUE = {
  rgb: '37, 99, 235',
  badge: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
  stripe: 'bg-blue-100 dark:bg-blue-900',
};
const GREEN = {
  rgb: '5, 150, 105',
  badge: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
  stripe: 'bg-green-100 dark:bg-green-900',
};
const PURPLE = {
  rgb: '124, 58, 237',
  badge: 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300',
  stripe: 'bg-purple-100 dark:bg-purple-900',
};
const RED = {
  rgb: '220, 38, 38',
  badge: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
  stripe: 'bg-red-100 dark:bg-red-900',
};
const CYAN = {
  rgb: '14, 116, 144',
  badge: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900 dark:text-cyan-300',
  stripe: 'bg-cyan-100 dark:bg-cyan-900',
};
const ORANGE = {
  rgb: '234, 88, 12',
  badge: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300',
  stripe: 'bg-orange-100 dark:bg-orange-900',
};
const GRAY = {
  rgb: '75, 85, 99',
  badge: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
  stripe: 'bg-gray-100 dark:bg-gray-700',
};
const PINK = {
  rgb: '219, 39, 119',
  badge: 'bg-pink-100 text-pink-700 dark:bg-pink-900 dark:text-pink-300',
  stripe: 'bg-pink-100 dark:bg-pink-900',
};
const AMBER = {
  rgb: '180, 83, 9',
  badge: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300',
  stripe: 'bg-amber-100 dark:bg-amber-900',
};
const INDIGO = {
  rgb: '79, 70, 229',
  badge: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300',
  stripe: 'bg-indigo-100 dark:bg-indigo-900',
};

const BY_NAME: Record<string, ExamTypeStyle> = {
  p1: BLUE,
  p2: GREEN,
  p3: PURPLE,
  exame: RED,
  testinho: CYAN,
  sub: ORANGE,
  outros: GRAY,
};
const OTHERS = [PINK, AMBER, INDIGO];

/** Soma dos caracteres: a mesma cor para o mesmo nome, em qualquer ordem e em qualquer tela. */
const nameHash = (name: string) => [...name].reduce((sum, char) => sum + char.charCodeAt(0), 0);

/** Cor fixa para os tipos conhecidos; os demais ganham uma conforme o nome. */
export const examTypeStyle = ({ name }: ExamType): ExamTypeStyle => {
  const key = name.trim().toLowerCase();
  return BY_NAME[key] ?? OTHERS[nameHash(key) % OTHERS.length];
};
