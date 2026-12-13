const format = (value: string, options: Intl.DateTimeFormatOptions) => new Date(value).toLocaleString('pt-BR', options);

export const formatDay = (value: string, month: 'short' | 'long' = 'short') =>
  format(value, { day: '2-digit', month, year: 'numeric' });

export const formatTime = (value: string) => format(value, { hour: '2-digit', minute: '2-digit' });

export const isSameDay = (start: string | Date, end: string | Date) =>
  new Date(start).toDateString() === new Date(end).toDateString();
