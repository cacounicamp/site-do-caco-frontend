/** Dia e mês no verde do calendário. */
export function DateBlock({ date }: { date: string | Date }) {
  const value = new Date(date);

  return (
    <span
      aria-hidden
      className="flex h-14 w-[52px] shrink-0 flex-col items-center justify-center rounded-lg bg-rainbow-green-fill font-mono text-xs font-semibold uppercase text-rainbow-green-ink"
    >
      <span className="text-xl leading-6">{value.getDate()}</span>
      {value.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}
    </span>
  );
}
