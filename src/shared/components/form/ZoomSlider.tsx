import { Slider } from '@/shared/ui/slider';

interface ZoomSliderProps {
  value: number;
  onChange: (zoom: number) => void;
}

/** Zoom do recorte de imagem, de 1x a 3x. */
export function ZoomSlider({ value, onChange }: ZoomSliderProps) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm font-medium">
        <span>Zoom</span>
        <span className="text-xs text-muted-foreground">{value.toFixed(1)}x</span>
      </div>
      <Slider
        aria-label="Zoom"
        min={1}
        max={3}
        step={0.01}
        value={[value]}
        onValueChange={([zoom]) => onChange(zoom)}
      />
    </div>
  );
}
