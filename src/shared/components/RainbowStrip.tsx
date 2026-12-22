const FLAGS = {
  /** As seis cores da bandeira do orgulho LGBT. */
  pride: [
    'bg-rainbow-rose-pastel',
    'bg-rainbow-orange-pastel',
    'bg-rainbow-yellow-pastel',
    'bg-rainbow-green-pastel',
    'bg-rainbow-blue-pastel',
    'bg-rainbow-purple-pastel',
  ],
  /** Azul, rosa, branco, rosa e azul: a bandeira trans. */
  trans: [
    'bg-rainbow-blue-pastel',
    'bg-rainbow-pink-pastel',
    'bg-white',
    'bg-rainbow-pink-pastel',
    'bg-rainbow-blue-pastel',
  ],
};

/** A faixa de bandeira do cabeçalho (orgulho) e do rodapé (trans). Decorativa. */
export function RainbowStrip({ flag }: { flag: keyof typeof FLAGS }) {
  return (
    <div aria-hidden className="flex h-1.5">
      {FLAGS[flag].map((color, index) => (
        <span key={index} className={`flex-1 ${color}`} />
      ))}
    </div>
  );
}
