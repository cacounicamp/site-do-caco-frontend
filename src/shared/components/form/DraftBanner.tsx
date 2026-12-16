import { DraftTab } from '@/shared/components/form/DraftTab';

/** Para formulários: avisa que o que está sendo escrito fica guardado. */
export function DraftBanner({ onDiscard }: { onDiscard: () => void }) {
  return (
    <DraftTab
      message="Há um rascunho salvo neste navegador. Imagens e arquivos não são guardados."
      onDiscard={onDiscard}
    />
  );
}
