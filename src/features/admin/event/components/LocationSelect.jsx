import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, MapPin } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { locationService } from '@/shared/services/locationService';

/**
 * Escolha do local de um evento.
 * @param {string} value - id do local ('' para evento sem local)
 * @param {(id: string) => void} onChange
 * @param {object} [currentLocation] - local já salvo no evento, exibido enquanto a lista não chega
 */
export function LocationSelect({ value, onChange, currentLocation }) {
    const [locations, setLocations] = useState(null);
    const [error, setError] = useState(null);

    // Recarrega ao voltar para a aba, para o local recém-cadastrado em outra aba aparecer.
    useEffect(() => {
        const load = () => locationService.getAll()
            .then((data) => {
                setLocations(Array.isArray(data) ? data : []);
                setError(null);
            })
            .catch((err) => setError(err.message || 'Não foi possível carregar os locais.'));

        load();
        window.addEventListener('focus', load);
        return () => window.removeEventListener('focus', load);
    }, []);

    const options = locations ?? (currentLocation ? [currentLocation] : []);
    const selected = options.find((location) => location.id === value);

    // Um rascunho pode apontar para um local que já foi excluído.
    useEffect(() => {
        if (value && locations && !locations.some((location) => location.id === value)) {
            onChange('');
        }
    }, [value, locations, onChange]);

    return (
        <div className="space-y-2">
            <Label htmlFor="event-location"><MapPin className="w-4 h-4 inline mr-1" /> Local</Label>
            <select
                id="event-location"
                className="w-full border rounded-md p-2 text-sm bg-background"
                value={value}
                onChange={(e) => onChange(e.target.value)}
            >
                <option value="">Sem local</option>
                {options.map((location) => (
                    <option key={location.id} value={location.id}>{location.name}</option>
                ))}
            </select>

            {selected?.address && <p className="text-xs text-muted-foreground">{selected.address}</p>}
            {selected?.locationUrl && (
                <a href={selected.locationUrl} target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline inline-flex items-center gap-1">
                    Ver mapa <ExternalLink className="w-3 h-3" />
                </a>
            )}
            {error && <p className="text-xs text-destructive">{error}</p>}

            <p className="text-xs text-muted-foreground">
                Não achou?{' '}
                <Link to="/admin/locais" target="_blank" className="text-primary hover:underline">Cadastrar local</Link>
            </p>
        </div>
    );
}
