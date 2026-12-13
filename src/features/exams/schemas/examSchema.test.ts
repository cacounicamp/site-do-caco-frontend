import { describe, expect, it } from 'vitest';
import type { Exam } from '../api/examsApi';
import { examSchema, toCreateExam, toExamForm, toUpdateExam } from './examSchema';

const exam: Exam = {
  id: 'e1',
  year: 2024,
  type: { id: 't2', name: 'P2', displayOrder: 2 },
  fileUrl: 'drive.google.com/x',
  subject: { subjectCode: 'MC102', name: 'Algoritmos' },
  professor: { id: 'p1', name: 'Ana' },
};

describe('examSchema', () => {
  it('aceita a prova salva, completando o link', () => {
    expect(examSchema.safeParse(toExamForm(exam)).success).toBe(true);
  });

  it('recusa link sem http e ano fora do intervalo', () => {
    const values = toExamForm(exam);
    expect(examSchema.safeParse({ ...values, fileUrl: 'javascript:alert(1)' }).success).toBe(false);
    expect(examSchema.safeParse({ ...values, year: 1800 }).success).toBe(false);
  });
});

describe('envio', () => {
  const values = { ...toExamForm(exam), professorId: '' };

  it('pede a remoção do professor retirado na edição', () => {
    expect(toUpdateExam(values, exam)).toMatchObject({ removeProfessor: true, subjectCode: 'MC102' });
    expect(toUpdateExam(values, { ...exam, professor: null })).not.toHaveProperty('removeProfessor');
  });

  it('não envia professor vazio na criação', () => {
    expect(toCreateExam(values, 'MC102')).not.toHaveProperty('professorId');
  });
});
