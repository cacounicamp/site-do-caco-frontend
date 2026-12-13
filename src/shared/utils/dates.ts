/** Data por extenso, ex.: "5 de março de 2026". Vazio se a data for inválida. */
export function formatDate(value: string | null | undefined): string {
  const date = new Date(value ?? '');
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' }).format(date);
}

/** Junta o dia com a hora `HH:MM`; sem hora, vale `defaultTime`. */
export function combineDateAndTime(date: Date | null | undefined, time: string, defaultTime = '00:00'): Date | null {
  if (!date) return null;
  const [hours, minutes] = (time.trim() || defaultTime).split(':').map(Number);
  const combined = new Date(date);
  combined.setHours(hours, minutes, 0, 0);
  return combined;
}

/** ISO no horário local, sem fuso: é assim que o backend guarda as datas. */
export function toLocalISOString(date: Date | null | undefined): string | null {
  if (!date) return null;
  const pad = (value: number) => String(value).padStart(2, '0');
  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  return `${day}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}
