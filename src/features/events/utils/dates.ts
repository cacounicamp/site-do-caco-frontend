const format = (value: string | Date, options: Intl.DateTimeFormatOptions) =>
  new Date(value).toLocaleString('pt-BR', options).replace(/\./g, '');

export const formatDay = (value: string, month: 'short' | 'long' = 'short') =>
  new Date(value).toLocaleString('pt-BR', { day: '2-digit', month, year: 'numeric' });

/** `14h`, `22h21`. */
export function formatHour(value: string | Date) {
  const date = new Date(value);
  const minutes = date.getMinutes();
  return `${date.getHours()}h${minutes ? String(minutes).padStart(2, '0') : ''}`;
}

export const isSameDay = (start: string | Date, end: string | Date) =>
  new Date(start).toDateString() === new Date(end).toDateString();

const HALF_DAY = 12;

/** Vira a meia-noite e acaba de manhã: conta como um evento só do dia em que começou. */
export function isOvernight(start: string | Date, end: string | Date) {
  const to = new Date(end);
  return !isSameDay(start, to) && to.getHours() < HALF_DAY && to.getTime() - new Date(start).getTime() < 86_400_000;
}

/** O último dia em que o evento aparece no calendário. */
export const lastDay = (start: string, end: string) => new Date(isOvernight(start, end) ? start : end);

/** `sáb, 14 mar`, com o ano só quando não é o atual. */
export function formatShortDay(value: string | Date, now = new Date()) {
  const date = new Date(value);
  const year = date.getFullYear() === now.getFullYear() ? '' : ` ${date.getFullYear()}`;
  return `${format(date, { weekday: 'short' })}, ${date.getDate()} ${format(date, { month: 'short' })}${year}`;
}

/** Só o horário, ex.: `14h–18h`, `22h21 até 2h21 de dom`, `o dia todo`. */
export function formatHours(start: string, end: string) {
  const from = new Date(start);
  const to = new Date(end);
  if (from.getHours() === 0 && from.getMinutes() === 0 && to.getHours() === 23 && to.getMinutes() === 59) {
    return 'o dia todo';
  }
  if (isOvernight(from, to)) return `${formatHour(from)} até ${formatHour(to)} de ${format(to, { weekday: 'short' })}`;
  return from.getTime() === to.getTime() ? formatHour(from) : `${formatHour(from)}–${formatHour(to)}`;
}

/** Dia e horário numa linha, ex.: `sáb, 14 mar · 14h–18h`. */
export function formatSchedule(start: string, end: string, now = new Date()) {
  if (isSameDay(start, end) || isOvernight(start, end)) {
    return `${formatShortDay(start, now)} · ${formatHours(start, end)}`;
  }
  return `${formatShortDay(start, now)}, ${formatHour(start)} até ${formatShortDay(end, now)}, ${formatHour(end)}`;
}

/** O evento tem algum dia dentro do mês? `month` vai de 0 a 11, como no `Date`. */
export function happensInMonth(start: string, end: string, year: number, month: number) {
  return new Date(start) < new Date(year, month + 1, 1) && lastDay(start, end) >= new Date(year, month, 1);
}
