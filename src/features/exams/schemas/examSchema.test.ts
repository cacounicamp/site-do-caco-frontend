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

  it('aceita prova sem ano', () => {
    expect(examSchema.safeParse({ ...toExamForm(exam), year: null }).success).toBe(true);
  });
});

describe('envio', () => {
  const values = { ...toExamForm(exam), professorId: '' };

  it('pede a remoção do professor retirado na edição', () => {
    expect(toUpdateExam(values, exam)).toMatchObject({ removeProfessor: true, subjectCode: 'MC102' });
    expect(toUpdateExam(values, { ...exam, professor: null })).not.toHaveProperty('removeProfessor');
  });

  it('pede a remoção do ano apagado na edição', () => {
    expect(toUpdateExam({ ...values, year: null }, exam)).toMatchObject({ removeYear: true });
    expect(toUpdateExam({ ...values, year: null }, exam)).not.toHaveProperty('year');
    expect(toUpdateExam({ ...values, year: null }, { ...exam, year: null })).not.toHaveProperty('removeYear');
    expect(toUpdateExam(values, exam)).toMatchObject({ year: 2024 });
  });

  it('não envia ano vazio na criação', () => {
    expect(toCreateExam({ ...values, year: null }, 'MC102')).not.toHaveProperty('year');
  });

  it('não envia professor vazio na criação', () => {
    expect(toCreateExam(values, 'MC102')).not.toHaveProperty('professorId');
  });
});
