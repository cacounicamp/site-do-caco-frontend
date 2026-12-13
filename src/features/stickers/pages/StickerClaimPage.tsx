import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Gift, Keyboard, QrCode } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';
import { useToast } from '@/shared/ui/use-toast';
import { useAuth } from '@/shared/hooks/useAuth';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { ApiError } from '@/shared/lib/errors';
import { saveRedirect } from '@/shared/lib/redirect';
import { ClaimCodeForm } from '../components/ClaimCodeForm';
import { ClaimedSticker } from '../components/ClaimedSticker';
import { QRCodeScanner } from '../components/QRCodeScanner';
import { useClaimSticker } from '../hooks/useStickers';
import { extractCode, isValidCode } from '../utils/codes';

export function StickerClaimPage() {
  usePageTitle('Resgatar Figurinha');
  const { code: urlCode = '' } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { isAuthenticated } = useAuth();
  const { mutate, data: result, isPending, reset } = useClaimSticker();
  const [code, setCode] = useState(urlCode);
  const [scanning, setScanning] = useState(false);

  const claim = useCallback(
    (value: string) => {
      const login = () => {
        saveRedirect(`/figurinhas/resgatar/${value}`);
        navigate('/login', { replace: true });
      };
      if (!isAuthenticated) return login();
      mutate(value, { onError: (error) => error instanceof ApiError && error.status === 401 && login() });
    },
    [isAuthenticated, mutate, navigate],
  );

  // Quem chega pelo QR Code já resgata. O adiamento evita o envio duplo do StrictMode.
  useEffect(() => {
    if (!isValidCode(urlCode)) return undefined;
    const timer = setTimeout(() => claim(urlCode));
    return () => clearTimeout(timer);
  }, [urlCode, claim]);

  const handleScan = (text: string) => {
    setScanning(false);
    const scanned = extractCode(text);
    if (!scanned) {
      toast({ title: 'QR Code inválido', description: 'O código escaneado não é válido.', variant: 'destructive' });
      return;
    }
    setCode(scanned);
    claim(scanned);
  };

  const claimAnother = () => {
    reset();
    setCode('');
    // Tira o código usado do endereço, para recarregar a página não tentar de novo
    navigate('/figurinhas/resgatar', { replace: true });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-primary/5 via-background to-primary/10">
      {result ? (
        <ClaimedSticker result={result} onClaimAnother={claimAnother} />
      ) : (
        <div className="max-w-md w-full space-y-6">
          <div className="text-center space-y-2">
            <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Gift className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl font-bold">Resgatar Figurinha</h1>
            <p className="text-muted-foreground">
              Digite o código ou escaneie o QR Code para adicionar uma figurinha à sua coleção
            </p>
          </div>

          {scanning ? (
            <QRCodeScanner onScan={handleScan} onClose={() => setScanning(false)} />
          ) : (
            <>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Keyboard className="w-5 h-5 text-primary" /> Digitar Código
                  </CardTitle>
                  <CardDescription>Insira o código de resgate manualmente</CardDescription>
                </CardHeader>
                <CardContent>
                  <ClaimCodeForm value={code} onChange={setCode} onSubmit={claim} pending={isPending} />
                </CardContent>
              </Card>

              <p className="text-center text-xs uppercase text-muted-foreground">ou</p>

              <Button
                variant="outline"
                className="w-full h-14 border-2 border-dashed"
                onClick={() => setScanning(true)}
                disabled={isPending}
              >
                <QrCode className="w-5 h-5 mr-2" /> Escanear QR Code
              </Button>
            </>
          )}

          <div className="text-center">
            <Link
              to="/perfil"
              className="text-sm text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-1"
            >
              Ver minha coleção <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
