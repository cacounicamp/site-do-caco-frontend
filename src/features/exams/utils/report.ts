import type { Schema } from '@/shared/types/schemas';
import type { Exam } from '../api/examsApi';
import {
  professorPick,
  subjectPick,
  toApproval,
  typePick,
  type ApproveInput,
  type ExamDescription,
} from './submission';

export type Report = Schema<'ExamReportDTO'>;
export type ReportGroup = Schema<'ExamReportGroupDTO'>;
export type ReportedExam = NonNullable<ReportGroup['exam']>;
export type SubmitReportInput = Schema<'SubmitExamReportDTO'>;
export type ReportKind = Report['kind'];
export type ReportReason = NonNullable<Report['reason']>;
export type ReportStatus = Report['status'];

export const EXPLANATION_MIN = 20;
export const EXPLANATION_MAX = 1000;
export const RESPONSE_LIMIT = 500;

export const KINDS: Record<ReportKind, { choice: string; label: string }> = {
  CORRECTION: { choice: 'Está classificada errado', label: 'Classificação errada' },
  REMOVAL: { choice: 'Esta prova não deveria estar aqui', label: 'Pedido de remoção' },
};

export const REASONS: [ReportReason, string][] = [
  ['PERSONAL_DATA', 'Tem dados pessoais (nome, RA, nota)'],
  ['COPYRIGHT', 'Direitos autorais ou pedido de professorie'],
  ['WRONG_FILE', 'Arquivo errado ou corrompido'],
  ['DUPLICATE', 'Já existe no banco'],
  ['OTHER', 'Outro'],
];

export const reasonLabel = (reason: ReportReason) => REASONS.find(([value]) => value === reason)?.[1] ?? reason;

export const STATUSES: Record<ReportStatus, { label: string; style: string }> = {
  OPEN: { label: 'Aguardando', style: 'bg-rainbow-yellow-fill text-rainbow-yellow-ink' },
  RESOLVED: { label: 'Aceita', style: 'bg-rainbow-green-fill text-rainbow-green-ink' },
  DISMISSED: { label: 'Recusada', style: 'bg-muted text-muted-foreground' },
};

/** Pedidos de remoção com estes motivos tornam a prova um problema agora: ela está pública. */
export const URGENT_REASONS: ReportReason[] = ['PERSONAL_DATA'];
/** Nestes, o mesmo arquivo não deve voltar. */
export const BLOCKING_REASONS: ReportReason[] = ['PERSONAL_DATA', 'COPYRIGHT'];

/** A classificação de uma prova como campos de formulário. */
export function describeExam(exam: Exam): ExamDescription {
  return {
    subject: { kind: 'existing', subjectCode: exam.subject.subjectCode, name: exam.subject.name },
    type: { kind: 'existing', id: exam.type.id },
    professor: exam.professor && { kind: 'existing', professor: exam.professor },
    year: exam.year === null ? '' : String(exam.year),
  };
}

export function describeReportedExam(exam: ReportedExam): ExamDescription {
  return {
    subject: { kind: 'existing', subjectCode: exam.subjectCode, name: exam.subjectName },
    type: { kind: 'existing', id: exam.typeId },
    professor:
      exam.professorId && exam.professorName
        ? { kind: 'existing', professor: { id: exam.professorId, name: exam.professorName } }
        : null,
    year: exam.year === null ? '' : String(exam.year),
  };
}

/**
 * Só o que mudou em relação à prova: o backend entende o que não vem como "não mexer", e
 * `noProfessor` e `noYear` como "tirar".
 */
export function correctionChanges(original: ExamDescription, edited: ExamDescription): Partial<SubmitReportInput> {
  const changes: Partial<SubmitReportInput> = {};
  const { subject, type, professor, year } = edited;

  if (subject?.kind === 'new') {
    changes.newSubjectCode = subject.code.trim().toUpperCase();
    changes.newSubjectName = subject.name.trim();
  } else if (
    subject &&
    subject.subjectCode !== (original.subject?.kind === 'existing' && original.subject.subjectCode)
  ) {
    changes.subjectCode = subject.subjectCode;
  }

  if (type?.kind === 'new') changes.newTypeName = type.name.trim();
  else if (type && type.id !== (original.type?.kind === 'existing' && original.type.id)) changes.typeId = type.id;

  const originalProfessor = original.professor?.kind === 'existing' ? original.professor.professor.id : null;
  if (!professor) {
    if (originalProfessor) changes.noProfessor = true;
  } else if (professor.kind === 'new') {
    changes.newProfessorName = professor.name.trim();
  } else if (professor.professor.id !== originalProfessor) {
    changes.professorId = professor.professor.id;
  }

  if (year.trim() === '') {
    if (original.year !== '') changes.noYear = true;
  } else if (year.trim() !== original.year) {
    changes.year = Number(year);
  }
  return changes;
}

export const explanationProblem = (explanation: string) => {
  const missing = EXPLANATION_MIN - explanation.trim().length;
  return missing > 0 ? `Explique melhor: faltam ${missing} caracteres` : undefined;
};

/** A denúncia como o backend a quer. */
export function toReportInput(
  examId: string,
  explanation: string,
  what: { kind: 'REMOVAL'; reason: ReportReason } | { kind: 'CORRECTION'; changes: Partial<SubmitReportInput> },
): SubmitReportInput {
  const base = { examId, kind: what.kind, explanation: explanation.trim() };
  return what.kind === 'REMOVAL' ? { ...base, reason: what.reason } : { ...base, ...what.changes };
}

/** O que a denúncia sugere, em linhas legíveis. */
export function proposalLines({ proposed }: Pick<Report, 'proposed'>): string[] {
  if (!proposed) return [];
  const named = (label: string, choice: NonNullable<Report['proposed']>['subject']) =>
    choice?.name &&
    `${label}: ${choice.code ? `${choice.code} - ` : ''}${choice.name}${choice.suggested ? ' (nova)' : ''}`;
  return [
    named('Disciplina', proposed.subject),
    named('Tipo', proposed.type),
    proposed.noProfessor ? 'Professorie: nenhume' : named('Professorie', proposed.professor),
    proposed.noYear ? 'Ano: nenhum' : proposed.year !== null && `Ano: ${proposed.year}`,
  ].filter((line): line is string => Boolean(line));
}

/** A classificação atual com a sugestão de uma denúncia por cima, para o admin só conferir. */
export function applyProposal(base: ExamDescription, { proposed }: Pick<Report, 'proposed'>): ExamDescription {
  if (!proposed) return base;
  return {
    subject: (proposed.subject && subjectPick(proposed.subject)) ?? base.subject,
    type: (proposed.type && typePick(proposed.type)) ?? base.type,
    professor: proposed.noProfessor
      ? null
      : ((proposed.professor && professorPick(proposed.professor)) ?? base.professor),
    year: proposed.noYear ? '' : proposed.year !== null ? String(proposed.year) : base.year,
  };
}

export const toClassification = (description: ExamDescription): ApproveInput => toApproval(description);
