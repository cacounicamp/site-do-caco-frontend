import { env } from '@/config/env';
import type { Subject } from '../api/examsApi';

/**
 * O endereço de um arquivo de prova, pronto para abrir. Links antigos podem ter sido salvos sem o
 * protocolo, e os de provas enviadas vêm relativos à API quando o servidor não sabe o próprio endereço.
 */
export function toExternalUrl(url: string) {
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith('/')) return new URL(url, new URL(env.apiBaseUrl, window.location.origin)).href;
  return `https://${url}`;
}

/** As letras antes do primeiro número: `MC102` é do grupo `MC`. */
export const subjectPrefix = (code: string) => {
  const normalized = code.trim().toUpperCase();
  return normalized.match(/^[^\d\s]+/)?.[0] ?? (normalized || '#');
};

/** Disciplinas agrupadas pelo prefixo, com grupos e itens em ordem alfabética. */
export function groupSubjects(subjects: Subject[]): [string, Subject[]][] {
  const sorted = [...subjects].sort((a, b) => a.subjectCode.localeCompare(b.subjectCode, 'pt-BR'));
  const groups = new Map<string, Subject[]>();
  for (const subject of sorted) {
    const prefix = subjectPrefix(subject.subjectCode);
    groups.set(prefix, [...(groups.get(prefix) ?? []), subject]);
  }
  return [...groups].sort(([a], [b]) => a.localeCompare(b));
}

/** Do ano mais recente ao mais antigo; as provas sem ano ficam por último. */
export const byYearDesc = (a: { year: number | null }, b: { year: number | null }) =>
  a.year === b.year ? 0 : a.year === null ? 1 : b.year === null ? -1 : b.year - a.year;
