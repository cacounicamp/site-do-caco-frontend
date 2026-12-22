import { describe, expect, it } from 'vitest';
import { applyProposal, correctionChanges, explanationProblem, toReportInput, type Report } from './report';
import type { ExamDescription } from './submission';

const professor = { id: 'p1', name: 'Maria' };
const original: ExamDescription = {
  subject: { kind: 'existing', subjectCode: 'MC102', name: 'Algoritmos' },
  type: { kind: 'existing', id: 't1' },
  professor: { kind: 'existing', professor },
  year: '2023',
};

describe('correctionChanges', () => {
  it('não manda nada quando nada mudou', () => {
    expect(correctionChanges(original, original)).toEqual({});
  });

  it('manda só o que mudou', () => {
    const edited = { ...original, type: { kind: 'existing', id: 't2' } as const, year: '2022' };
    expect(correctionChanges(original, edited)).toEqual({ typeId: 't2', year: 2022 });
  });

  it('pede para tirar professorie e ano quando ficam vazios', () => {
    expect(correctionChanges(original, { ...original, professor: null, year: '' })).toEqual({
      noProfessor: true,
      noYear: true,
    });
  });

  it('não pede para tirar o que a prova já não tem', () => {
    const bare = { ...original, professor: null, year: '' };
    expect(correctionChanges(bare, bare)).toEqual({});
  });

  it('manda nomes novos padronizados', () => {
    const edited: ExamDescription = {
      ...original,
      subject: { kind: 'new', code: ' mc999 ', name: ' Nova ' },
      professor: { kind: 'new', name: ' Ana ' },
    };
    expect(correctionChanges(original, edited)).toEqual({
      newSubjectCode: 'MC999',
      newSubjectName: 'Nova',
      newProfessorName: 'Ana',
    });
  });
});

describe('toReportInput', () => {
  it('remoção leva o motivo e nenhuma sugestão', () => {
    expect(toReportInput('e1', ' texto ', { kind: 'REMOVAL', reason: 'OTHER' })).toEqual({
      examId: 'e1',
      kind: 'REMOVAL',
      explanation: 'texto',
      reason: 'OTHER',
    });
  });
});

describe('explanationProblem', () => {
  it('conta o que falta', () => {
    expect(explanationProblem('curto')).toContain('15');
    expect(explanationProblem('x'.repeat(20))).toBeUndefined();
  });
});

describe('applyProposal', () => {
  const choice = { id: null, name: null, code: null, suggested: false, similar: [] };

  it('põe a sugestão por cima da classificação atual', () => {
    const report = {
      proposed: {
        subject: null,
        professor: { ...choice, suggested: true, name: 'Ana' },
        noProfessor: false,
        type: null,
        year: null,
        noYear: true,
      },
    } as Pick<Report, 'proposed'>;
    expect(applyProposal(original, report)).toEqual({
      ...original,
      professor: { kind: 'new', name: 'Ana' },
      year: '',
    });
  });
});
