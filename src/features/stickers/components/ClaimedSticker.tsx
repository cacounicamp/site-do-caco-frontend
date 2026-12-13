import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';
import type { ClaimedSticker as ClaimResult } from '../api/stickersApi';
import { OriginEventInfo } from './OriginEventInfo';

interface ClaimedStickerProps {
  result: ClaimResult;
  onClaimAnother: () => void;
}

export function ClaimedSticker({ result, onClaimAnother }: ClaimedStickerProps) {
  const { sticker, obtainedAt } = result;

  return (
    <Card className="max-w-md w-full">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
          <Check className="w-8 h-8 text-green-600 dark:text-green-400" />
        </div>
        <CardTitle className="text-2xl">Figurinha Resgatada!</CardTitle>
        <CardDescription>Resgatada em {new Date(obtainedAt).toLocaleString('pt-BR')}</CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <img
          src={sticker.imageUrl}
          alt={sticker.name}
          className="w-full aspect-square rounded-xl object-cover bg-muted"
        />
        <div className="space-y-2">
          <h2 className="text-xl font-bold">{sticker.name}</h2>
          {sticker.description && <p className="text-sm text-muted-foreground">{sticker.description}</p>}
        </div>
        <OriginEventInfo event={sticker.originEvent} />
        <div className="space-y-2">
          <Button asChild className="w-full">
            <Link to="/perfil">
              Ver Minha Coleção <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
          <Button variant="outline" onClick={onClaimAnother} className="w-full">
            Resgatar Outra Figurinha
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
