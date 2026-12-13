import type { Subject } from '../api/examsApi';

/** Links antigos podem ter sido salvos sem o protocolo. */
export const toExternalUrl = (url: string) => (/^https?:\/\//i.test(url) ? url : `https://${url}`);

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
