import { describe, expect, it } from 'vitest';
import { emptyEventForm, eventSchema, toEventForm, toEventFormData } from './eventSchema';

const valid = {
  ...emptyEventForm,
  title: 'Recepção',
  slug: 'recepcao',
  description: 'Boas-vindas',
  startDate: new Date(2026, 2, 10),
};
const noCover = { file: null, removed: false };

const errorPaths = (values: unknown) => eventSchema.safeParse(values).error?.issues.map((issue) => issue.path[0]);

describe('eventSchema', () => {
  it('aceita um evento de um dia sem horários', () => {
    expect(eventSchema.safeParse(valid).success).toBe(true);
  });

  it('exige a data de término quando termina em outro dia', () => {
    expect(errorPaths({ ...valid, differentDay: true })).toEqual(['endDate']);
  });

  it('recusa término antes do início', () => {
    expect(errorPaths({ ...valid, startTime: '14:00', endTime: '13:00' })).toEqual(['endTime']);
  });
});

describe('toEventFormData', () => {
  it('manda as datas no horário local e ignora a data de término escondida', () => {
    const data = toEventFormData({ ...valid, endDate: new Date(2026, 5, 1) }, noCover, false);

    expect(data.get('startDate')).toBe('2026-03-10T00:00:00');
    expect(data.get('endDate')).toBe('2026-03-10T23:59:00');
    expect(data.has('status')).toBe(false);
    expect(data.has('removeLocation')).toBe(false);
  });

  it('na edição sem local, pede a remoção', () => {
    const data = toEventFormData(valid, noCover, true);

    expect(data.get('removeLocation')).toBe('true');
    expect(data.get('status')).toBe('SCHEDULED');
  });
});

describe('toEventForm', () => {
  it('reconstrói os campos a partir do evento', () => {
    const form = toEventForm({
      id: '1',
      title: 'Recepção',
      slug: 'recepcao',
      description: 'Boas-vindas',
      startDate: '2026-03-10T08:30:00',
      endDate: '2026-03-11T18:00:00',
      location: null,
      coverImage: null,
      type: 'IC',
      importance: 'MAJOR',
      status: 'ENDED',
      gallery: [],
      userParticipationStatus: null,
    });

    expect(form).toMatchObject({ startTime: '08:30', endTime: '18:00', differentDay: true, locationId: '' });
  });
});
