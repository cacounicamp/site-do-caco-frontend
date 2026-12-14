import { describe, expect, it } from 'vitest';
import { toCalendarFile } from './calendarFile';

describe('toCalendarFile', () => {
  it('escreve datas locais e escapa o texto', () => {
    const file = toCalendarFile({
      title: 'Churrasco, o retorno',
      startDate: '2026-03-14T14:00:00',
      endDate: '2026-03-14T18:00:00',
      url: 'https://caco/eventos/churrasco',
    });

    expect(file).toContain('DTSTART:20260314T140000\r\n');
    expect(file).toContain('SUMMARY:Churrasco\\, o retorno');
    expect(file).not.toContain('LOCATION');
  });
});
