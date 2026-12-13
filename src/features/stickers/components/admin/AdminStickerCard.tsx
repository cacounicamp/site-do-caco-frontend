import { Gift, Pencil, Zap } from 'lucide-react';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import { EVENT_TYPES } from '@/features/events';

import type { Sticker } from '../../api/stickersApi';
const DAY = 24 * 60 * 60 * 1000;

interface AdminStickerCardProps {
  sticker: Sticker;
  now: number;
  onEdit: (sticker: Sticker) => void;
  onCodes: (sticker: Sticker) => void;
}

export function AdminStickerCard({ sticker, now, onEdit, onCodes }: AdminStickerCardProps) {
  const { originEvent } = sticker;

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative aspect-square bg-muted">
        <img src={sticker.imageUrl} alt={sticker.name} className="w-full h-full object-cover" />
        {now - Date.parse(sticker.createdAt) < DAY && (
          <Badge className="absolute top-2 right-2 gap-1 bg-green-600 hover:bg-green-700">
            <Zap className="h-3 w-3" /> Novo
          </Badge>
        )}
      </div>

      <CardContent className="p-4 space-y-3">
        <div>
          <h3 className="font-semibold text-sm line-clamp-2">{sticker.name}</h3>
          {sticker.description && (
            <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{sticker.description}</p>
          )}
          <p className="text-xs text-muted-foreground mt-1">
            Criada em {new Date(sticker.createdAt).toLocaleDateString('pt-BR')}
          </p>
        </div>

        {originEvent ? (
          <div className="space-y-1 p-2 rounded-md bg-muted/50 border text-xs">
            <p className="font-medium line-clamp-1">{originEvent.title}</p>
            <p className="text-muted-foreground">{new Date(originEvent.startDate).toLocaleDateString('pt-BR')}</p>
            <Badge variant="outline" className="text-xs px-1.5 py-0">
              {EVENT_TYPES[originEvent.type].label}
            </Badge>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground italic p-2 rounded-md bg-muted/30">Sem evento associado</p>
        )}

        <div className="flex gap-2">
          <Button size="sm" variant="outline" className="flex-1" onClick={() => onEdit(sticker)}>
            <Pencil className="h-3.5 w-3.5 mr-1" /> Editar
          </Button>
          <Button size="sm" variant="outline" className="flex-1" onClick={() => onCodes(sticker)}>
            <Gift className="h-3.5 w-3.5 mr-1" /> Códigos
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
