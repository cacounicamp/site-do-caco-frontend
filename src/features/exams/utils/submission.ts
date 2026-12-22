import type { Schema } from '@/shared/types/schemas';
import type { Professor } from '../api/examsApi';

export type Submission = Schema<'ExamSubmissionDTO'>;
/** Os valores finais de uma prova, decididos pelo admin: vale para aprovar envios e aplicar correções. */
export type ApproveInput = Schema<'ExamClassificationDTO'>;
export type Choice = Submission['subject'];

/** Cada campo da prova é um registro que já existe ou uma sugestão de novo. `null`: nada escolhido. */
export type SubjectPick =
  { kind: 'existing'; subjectCode: string; name: string } | { kind: 'new'; code: string; name: string } | null;
export type TypePick = { kind: 'existing'; id: string } | { kind: 'new'; name: string } | null;
export type ProfessorPick = { kind: 'existing'; professor: Professor } | { kind: 'new'; name: string } | null;

export interface ExamDescription {
  subject: SubjectPick;
  type: TypePick;
  professor: ProfessorPick;
  /** Como está no campo; vazio: desconhecido. */
  year: string;
}

export const EMPTY_DESCRIPTION: ExamDescription = { subject: null, type: null, professor: null, year: '' };

export const MIN_YEAR = 1970;
export const NOTE_LIMIT = 500;

export type DescriptionProblems = Partial<Record<keyof ExamDescription, string>>;

/** O que falta ou está errado em cada campo. Vazio: pode enviar. */
export function descriptionProblems(
  { subject, type, professor, year }: ExamDescription,
  currentYear = new Date().getFullYear(),
): DescriptionProblems {
  const problems: DescriptionProblems = {};
  if (!subject) problems.subject = 'Escolha a disciplina';
  else if (subject.kind === 'new' && (!subject.code.trim() || !subject.name.trim()))
    problems.subject = 'Informe o código e o nome da disciplina';
  if (!type) problems.type = 'Escolha o tipo de prova';
  else if (type.kind === 'new' && !type.name.trim()) problems.type = 'Escreva o nome do tipo';
  if (professor?.kind === 'new' && !professor.name.trim()) problems.professor = 'Escreva o nome, ou escolha “Não sei”';
  if (year.trim()) {
    const value = Number(year);
    if (!Number.isInteger(value) || value < MIN_YEAR || value > currentYear)
      problems.year = `Use um ano entre ${MIN_YEAR} e ${currentYear}, ou deixe em branco`;
  }
  return problems;
}

/** O corpo do envio. Só entra o lado escolhido de cada campo: o backend recusa os dois juntos. */
export function toSubmissionForm({ subject, type, professor, year }: ExamDescription, files: File[], note: string) {
  const data = new FormData();
  files.forEach((file) => data.append('files', file));
  if (subject?.kind === 'existing') data.append('subjectCode', subject.subjectCode);
  if (subject?.kind === 'new') {
    data.append('newSubjectCode', subject.code.trim().toUpperCase());
    data.append('newSubjectName', subject.name.trim());
  }
  if (type?.kind === 'existing') data.append('typeId', type.id);
  if (type?.kind === 'new') data.append('newTypeName', type.name.trim());
  if (professor?.kind === 'existing') data.append('professorId', professor.professor.id);
  if (professor?.kind === 'new') data.append('newProfessorName', professor.name.trim());
  if (year.trim()) data.append('year', year.trim());
  if (note.trim()) data.append('note', note.trim());
  return data;
}

/** A aprovação leva todos os valores finais: o que ficar de fora fica vazio na prova. */
export function toApproval({ subject, type, professor, year }: ExamDescription): ApproveInput {
  return {
    ...(subject?.kind === 'existing' && { subjectCode: subject.subjectCode }),
    ...(subject?.kind === 'new' && {
      newSubject: { subjectCode: subject.code.trim().toUpperCase(), name: subject.name.trim() },
    }),
    ...(type?.kind === 'existing' && { typeId: type.id }),
    ...(type?.kind === 'new' && { newTypeName: type.name.trim() }),
    ...(professor?.kind === 'existing' && { professorId: professor.professor.id }),
    ...(professor?.kind === 'new' && { newProfessorName: professor.name.trim() }),
    ...(year.trim() && { year: Number(year) }),
  };
}

/** A escolha vinda do backend como campo do formulário. Registro apagado (sem nome) volta vazio. */
export const subjectPick = (choice: Choice): SubjectPick =>
  choice.suggested
    ? { kind: 'new', code: choice.code ?? '', name: choice.name ?? '' }
    : choice.id && choice.name
      ? { kind: 'existing', subjectCode: choice.id, name: choice.name }
      : null;

export const typePick = (choice: Choice): TypePick =>
  choice.suggested
    ? { kind: 'new', name: choice.name ?? '' }
    : choice.id && choice.name
      ? { kind: 'existing', id: choice.id }
      : null;

export const professorPick = (choice: Choice | null): ProfessorPick =>
  !choice
    ? null
    : choice.suggested
      ? { kind: 'new', name: choice.name ?? '' }
      : choice.id && choice.name
        ? { kind: 'existing', professor: { id: choice.id, name: choice.name } }
        : null;

/** O formulário do admin já preenchido com o que veio. */
export function fromSubmission({ subject, type, professor, year }: Submission): ExamDescription {
  return {
    subject: subjectPick(subject),
    type: typePick(type),
    professor: professorPick(professor),
    year: year === null ? '' : String(year),
  };
}
