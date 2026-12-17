import { AlertCircle, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import loginImage from '@/assets/loginImage.webp';
import sapoCartola from '@/assets/sapos-login/sapo-cartola.webp';
import sapepino from '@/assets/sapos-login/sapepino.webp';
import { site } from '@/config/site';
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader } from '@/shared/ui/card';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { goToGoogleLogin } from '../api/authApi';
import { useLoginNudge } from '../hooks/useLoginNudge';

const ERRORS: Record<string, [title: string, description: string]> = {
  access_denied: ['Acesso negado', 'Você cancelou o login com o Google. Tente novamente quando estiver pronte.'],
  invalid_account: [
    'Conta inválida',
    'A conta selecionada não é válida. Use uma conta institucional que termine com @dac.unicamp.br',
  ],
  invalid_domain: ['E-mail não autorizado', 'Apenas contas @dac.unicamp.br são permitidas para fazer login.'],
  server_error: ['Erro no servidor', 'Ocorreu um erro no servidor. Por favor, tente novamente mais tarde.'],
  authentication_failed: [
    'Autenticação falhou',
    'Não foi possível completar a autenticação. Verifique sua conexão e tente novamente.',
  ],
  token_expired: ['Sessão expirada', 'Sua sessão expirou durante o processo de login. Por favor, tente novamente.'],
};

export function LoginPage() {
  usePageTitle('Entrar');
  const options = useLoginNudge<HTMLDivElement>();
  const [searchParams, setSearchParams] = useSearchParams();
  // O erro vem do backend pela URL
  const error = searchParams.get('error');
  const message =
    error && (ERRORS[error] ?? ['Erro desconhecido', `Ocorreu um erro durante o login. Código: ${error}`]);

  const closeError = () => {
    searchParams.delete('error');
    setSearchParams(searchParams);
  };

  return (
    <div className="container mx-auto px-4 py-6 md:py-16">
      {/* Alerta de Erro Persistente */}
      {message && (
        <div className="max-w-6xl mx-auto mb-4 md:mb-6">
          <Alert variant="destructive" className="relative pr-12">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>{message[0]}</AlertTitle>
            <AlertDescription>{message[1]}</AlertDescription>
            <button
              type="button"
              onClick={closeError}
              className="absolute right-3 top-3 rounded-sm opacity-70 hover:opacity-100 focus:outline-none disabled:pointer-events-none"
              aria-label="Fechar alerta"
            >
              <X className="h-4 w-4" />
            </button>
          </Alert>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6 md:gap-8 items-center max-w-6xl mx-auto">
        {/* Área de Arte */}
        <div className="flex items-center justify-center order-2 md:order-1">
          <img
            src={loginImage}
            alt="Sapos de capa: junte-se a nós, espalhe a palavra CACal"
            className="w-full h-auto rounded-2xl object-contain"
          />
        </div>

        {/* Card de Login */}
        <div className="flex items-center justify-center order-1 md:order-2">
          <div className="relative isolate mt-28 w-full max-w-md md:my-28">
            {/* Os sapos espiam de trás do card: a base cortada de cada um fica escondida por ele */}
            <img
              src={sapoCartola}
              alt=""
              className="pointer-events-none absolute bottom-full left-6 -z-10 h-28 w-auto max-w-none translate-y-3 -rotate-6"
            />
            {/* Só há espaço do lado em telas largas; nas outras, este também sai por cima */}
            <img
              src={sapepino}
              alt=""
              className="pointer-events-none absolute bottom-full right-4 -z-10 h-28 w-auto max-w-none translate-y-3 rotate-6 xl:bottom-auto xl:left-full xl:right-auto xl:top-1/2 xl:-translate-x-4 xl:-translate-y-1/2 xl:rotate-90"
            />
            <Card className="w-full">
              <CardHeader>
                <h1 className="text-center text-2xl font-bold">Entrar</h1>
                <p className="text-center text-sm text-muted-foreground">Com a sua conta Google da Unicamp</p>
              </CardHeader>
              <CardContent ref={options} className="space-y-4">
                {/* Aviso sobre conta DAC */}
                <div className="flex gap-3 rounded-lg bg-rainbow-yellow-fill p-3 text-sm text-rainbow-yellow-ink">
                  <AlertCircle className="h-5 w-5 shrink-0" />
                  <p>
                    Use a conta que termina em <span className="font-mono font-semibold">@dac.unicamp.br</span>
                  </p>
                </div>

                {/* Botão Google OAuth */}
                <Button
                  data-login-option
                  onClick={goToGoogleLogin}
                  // As cores são as que o Google permite; escuro no tema claro e claro no escuro
                  className="h-12 w-full gap-3 rounded-full border border-[#131314] bg-[#131314] pl-1.5 text-base font-semibold text-white hover:bg-[#3c4043] dark:border-[#747775] dark:bg-white dark:text-[#1f1f1f] dark:hover:bg-neutral-200"
                >
                  <span className="mr-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white">
                    <svg aria-hidden className="!h-5 !w-5" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                  </span>
                  {/* A margem igual à do círculo mantém o texto no meio do botão */}
                  <span className="mr-auto pr-9">Continuar com Google</span>
                </Button>

                <div className="text-center text-xs text-muted-foreground mt-4">
                  Ao utilizar o site, você concorda com nossos{' '}
                  <a
                    href={site.termsOfServiceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    Termos de Serviço
                  </a>{' '}
                  e{' '}
                  <a
                    href={site.privacyPolicyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    Política de Privacidade
                  </a>
                  .
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
