interface CalendarEntry {
  title: string;
  startDate: string;
  endDate: string;
  location?: string;
  url: string;
}

// Horário local, sem fuso: é assim que o backend guarda as datas
const stamp = (value: string) => value.slice(0, 19).replace(/[-:]/g, '');
const escape = (value: string) => value.replace(/[\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');

/** O evento no formato `.ics`, que qualquer agenda importa. */
export function toCalendarFile({ title, startDate, endDate, location, url }: CalendarEntry) {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CACo//Site do CACo//PT',
    'BEGIN:VEVENT',
    `UID:${url}`,
    `DTSTAMP:${stamp(new Date().toISOString())}Z`,
    `DTSTART:${stamp(startDate)}`,
    `DTEND:${stamp(endDate)}`,
    `SUMMARY:${escape(title)}`,
    ...(location ? [`LOCATION:${escape(location)}`] : []),
    `URL:${url}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function downloadCalendarFile(entry: CalendarEntry, filename: string) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([toCalendarFile(entry)], { type: 'text/calendar' }));
  link.download = `${filename}.ics`;
  link.click();
  URL.revokeObjectURL(link.href);
}
