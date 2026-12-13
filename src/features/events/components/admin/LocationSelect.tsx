import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, MapPin } from 'lucide-react';
import { Label } from '@/shared/ui/label';
import type { Location } from '../../api/locationsApi';
import { useLocations } from '../../hooks/useLocations';

interface LocationSelectProps {
  value: string;
  onChange: (id: string) => void;
  currentLocation?: Location | null;
}

/**
 * Escolha do local de um evento. `value` é o id ('' para evento sem local) e
 * `currentLocation` é exibido enquanto a lista não chega.
 */
export function LocationSelect({ value, onChange, currentLocation }: LocationSelectProps) {
  const { data: locations, error } = useLocations();

  const options = locations ?? (currentLocation ? [currentLocation] : []);
  const selected = options.find((location) => location.id === value);
  // Um rascunho pode apontar para um local que já foi excluído
  const missing = Boolean(value && locations && !selected);

  useEffect(() => {
    if (missing) onChange('');
  }, [missing, onChange]);

  return (
    <div className="space-y-2">
      <Label htmlFor="event-location">
        <MapPin className="w-4 h-4 inline mr-1" /> Local
      </Label>
      <select
        id="event-location"
        className="w-full border rounded-md p-2 text-sm bg-background focus-visible:outline-none focus-visible:border-ring/50"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">Sem local</option>
        {options.map((location) => (
          <option key={location.id} value={location.id}>
            {location.name}
          </option>
        ))}
      </select>

      {selected?.address && <p className="text-xs text-muted-foreground">{selected.address}</p>}
      {selected?.locationUrl && (
        <a
          href={selected.locationUrl}
          target="_blank"
          rel="noreferrer"
          className="text-xs text-primary hover:underline inline-flex items-center gap-1"
        >
          Ver mapa <ExternalLink className="w-3 h-3" />
        </a>
      )}
      {error && <p className="text-xs text-destructive">{error.message}</p>}

      <p className="text-xs text-muted-foreground">
        Não achou?{' '}
        <Link to="/admin/locais" target="_blank" className="text-primary hover:underline">
          Cadastrar local
        </Link>
      </p>
    </div>
  );
}
