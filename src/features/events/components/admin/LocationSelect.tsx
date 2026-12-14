import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, MapPin } from 'lucide-react';
import { Label } from '@/shared/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import type { Location } from '../../api/locationsApi';
import { useLocations } from '../../hooks/useLocations';

// O Radix não aceita item com valor vazio
const NONE = 'none';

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
      <Select
        value={value || NONE}
        // O Radix emite '' quando a lista muda dentro de um formulário: não é uma escolha
        onValueChange={(id) => id && onChange(id === NONE ? '' : id)}
      >
        <SelectTrigger id="event-location">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={NONE}>Sem local</SelectItem>
          {options.map((location) => (
            <SelectItem key={location.id} value={location.id}>
              {location.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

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
