import { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useToast } from '@/shared/ui/use-toast';
import { Spinner } from '@/shared/components/Spinner';
import { useAuth } from '@/shared/hooks/useAuth';
import { ApiError } from '@/shared/lib/errors';
import { takeRedirect } from '@/shared/lib/redirect';
import { completeLogin } from '../api/authApi';

export function CallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  // Sincroniza o contexto na mão: este efeito pode rodar antes de o AuthProvider começar a ouvir
  const { login } = useAuth();
  // O StrictMode monta duas vezes: o login só pode rodar uma
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const go = (path: string) => navigate(path, { replace: true });

    const run = async () => {
      const token = searchParams.get('token');
      if (!token) return go('/login?error=authentication_failed');

      try {
        await completeLogin(token, Number(searchParams.get('expiresIn')) || undefined);
      } catch (error) {
        // O destino salvo continua guardado para depois do formulário
        if (error instanceof ApiError && error.code === 'form_required') {
          login();
          return go('/formulario-perfil');
        }
        toast({
          title: 'Erro na autenticação',
          description: error instanceof Error ? error.message : String(error),
          variant: 'destructive',
        });
        return go('/login?error=server_error');
      }

      login();
      toast({ title: 'Login realizado com sucesso!', description: 'Bem-vinde de volta ao CACo!' });
      go(takeRedirect());
    };

    run();
  }, [searchParams, navigate, toast, login]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <Spinner />
      <p className="text-lg font-medium">Processando autenticação...</p>
    </div>
  );
}
