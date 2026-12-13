import { describe, expect, it } from 'vitest';
import { emptyWarningForm, toWarningForm, toWarningInput, warningDraftSchema, warningSchema } from './warningSchema';

const valid = {
  ...emptyWarningForm,
  markdownText: 'Matrículas abertas',
  startDate: new Date(2026, 2, 10),
  endDate: new Date(2026, 2, 10),
};

describe('warningSchema', () => {
  it('aceita um aviso de um dia sem horários', () => {
    expect(warningSchema.safeParse(valid).success).toBe(true);
  });

  it('recusa término antes do início', () => {
    const result = warningSchema.safeParse({ ...valid, startTime: '14:00', endTime: '13:00' });

    expect(result.error?.issues[0].path).toEqual(['endDate']);
  });

  it('exige texto e datas', () => {
    const paths = warningSchema.safeParse(emptyWarningForm).error?.issues.map((issue) => issue.path[0]);

    expect(paths).toEqual(expect.arrayContaining(['markdownText', 'startDate', 'endDate']));
  });
});

describe('conversões', () => {
  it('usa o dia inteiro quando não há horário', () => {
    const input = toWarningInput(valid);

    expect(input.startsAt).toBe(new Date(2026, 2, 10, 0, 0).toISOString());
    expect(input.expiresAt).toBe(new Date(2026, 2, 10, 23, 59).toISOString());
  });

  it('editar e salvar sem mudanças preserva as datas', () => {
    const input = toWarningInput({ ...valid, startTime: '08:30', endTime: '18:00' });

    expect(toWarningInput(toWarningForm({ id: '1', ...input, severityLevel: 'LOW' }))).toEqual(input);
  });

  it('o rascunho recupera as datas e mantém as vazias', () => {
    const restored = warningDraftSchema.parse(JSON.parse(JSON.stringify({ ...valid, endDate: null })));

    expect(restored.startDate).toEqual(valid.startDate);
    expect(restored.endDate).toBeNull();
  });
});
