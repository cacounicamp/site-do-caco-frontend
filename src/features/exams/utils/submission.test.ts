import { describe, expect, it } from 'vitest';
import {
  descriptionProblems,
  EMPTY_DESCRIPTION,
  fromSubmission,
  toApproval,
  toSubmissionForm,
  type ExamDescription,
  type Submission,
} from './submission';

const existing: ExamDescription = {
  subject: { kind: 'existing', subjectCode: 'MC102', name: 'Algoritmos' },
  type: { kind: 'existing', id: 't1' },
  professor: null,
  year: '',
};

const suggested: ExamDescription = {
  subject: { kind: 'new', code: ' mc999 ', name: ' Nova ' },
  type: { kind: 'new', name: ' Lista ' },
  professor: { kind: 'new', name: ' Maria ' },
  year: '2024',
};

describe('descriptionProblems', () => {
  it('exige disciplina e tipo; professor e ano são opcionais', () => {
    expect(Object.keys(descriptionProblems(EMPTY_DESCRIPTION))).toEqual(['subject', 'type']);
    expect(descriptionProblems(existing)).toEqual({});
  });

  it('recusa sugestão pela metade e ano fora do intervalo', () => {
    const half: ExamDescription = { ...existing, subject: { kind: 'new', code: 'MC1', name: ' ' } };
    expect(descriptionProblems(half).subject).toBeDefined();
    expect(descriptionProblems({ ...existing, year: '1969' }, 2026).year).toBeDefined();
    expect(descriptionProblems({ ...existing, year: '2027' }, 2026).year).toBeDefined();
    expect(descriptionProblems({ ...existing, year: '2026' }, 2026).year).toBeUndefined();
  });
});

describe('toSubmissionForm', () => {
  const pdf = new File(['x'], 'p.pdf', { type: 'application/pdf' });

  it('não manda campo vazio nem a alternativa junto', () => {
    const data = toSubmissionForm(existing, [pdf], '  ');
    expect([...data.keys()]).toEqual(['files', 'subjectCode', 'typeId']);
  });

  it('manda as sugestões aparadas, com o código em maiúsculas', () => {
    const data = toSubmissionForm(suggested, [pdf, pdf], 'oi');
    expect(data.getAll('files')).toHaveLength(2);
    expect(data.get('newSubjectCode')).toBe('MC999');
    expect(data.get('newSubjectName')).toBe('Nova');
    expect(data.get('newProfessorName')).toBe('Maria');
    expect(data.get('year')).toBe('2024');
    expect(data.has('subjectCode') || data.has('typeId') || data.has('professorId')).toBe(false);
  });
});

describe('aprovação', () => {
  it('leva todos os valores finais', () => {
    expect(toApproval(existing)).toEqual({ subjectCode: 'MC102', typeId: 't1' });
    expect(toApproval(suggested)).toEqual({
      newSubject: { subjectCode: 'MC999', name: 'Nova' },
      newTypeName: 'Lista',
      newProfessorName: 'Maria',
      year: 2024,
    });
  });

  it('pré-preenche com o que veio, deixando vazio o que foi apagado', () => {
    const choice = { id: null, name: null, code: null, suggested: false, similar: [] };
    const submission = {
      subject: { ...choice, suggested: true, code: 'MC9', name: 'X' },
      type: { ...choice, id: 't1' },
      professor: { ...choice, id: 'p1', name: 'Ana' },
      year: null,
    } as unknown as Submission;

    expect(fromSubmission(submission)).toEqual({
      subject: { kind: 'new', code: 'MC9', name: 'X' },
      type: null,
      professor: { kind: 'existing', professor: { id: 'p1', name: 'Ana' } },
      year: '',
    });
  });
});
