import { describe, expect, it } from 'vitest';
import { byYearDesc, groupSubjects, toExternalUrl } from './exams';

describe('toExternalUrl', () => {
  it('resolve endereços relativos à API', () => {
    expect(toExternalUrl('/api/public/exam-files/x.pdf')).toMatch(/^https?:\/\/.+\/api\/public\/exam-files\/x\.pdf$/);
  });

  it('completa o protocolo que faltar', () => {
    expect(toExternalUrl('drive.google.com/x')).toBe('https://drive.google.com/x');
    expect(toExternalUrl('http://a.com')).toBe('http://a.com');
  });

  it('não deixa passar outros esquemas', () => {
    expect(toExternalUrl('javascript:alert(1)')).toBe('https://javascript:alert(1)');
  });
});

describe('groupSubjects', () => {
  it('agrupa pelo prefixo em ordem', () => {
    const subjects = ['MC202', 'F128', 'MC102'].map((subjectCode) => ({ subjectCode, name: subjectCode }));
    expect(groupSubjects(subjects).map(([prefix, items]) => [prefix, items.map((s) => s.subjectCode)])).toEqual([
      ['F', ['F128']],
      ['MC', ['MC102', 'MC202']],
    ]);
  });
});

describe('byYearDesc', () => {
  it('do mais recente ao mais antigo, com as sem ano por último', () => {
    const years = [{ year: null }, { year: 2020 }, { year: 2024 }, { year: null }];
    expect(years.sort(byYearDesc).map((exam) => exam.year)).toEqual([2024, 2020, null, null]);
  });
});
