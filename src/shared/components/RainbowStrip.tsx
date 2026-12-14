const COLORS = [
  'bg-rainbow-rose-pastel',
  'bg-rainbow-orange-pastel',
  'bg-rainbow-yellow-pastel',
  'bg-rainbow-green-pastel',
  'bg-rainbow-blue-pastel',
  'bg-rainbow-purple-pastel',
  'bg-rainbow-pink-pastel',
];

/** A faixa do arco-íris do cabeçalho e do rodapé. Decorativa. */
export function RainbowStrip() {
  return (
    <div aria-hidden className="grid h-1.5 grid-cols-7">
      {COLORS.map((color) => (
        <span key={color} className={color} />
      ))}
    </div>
  );
}
