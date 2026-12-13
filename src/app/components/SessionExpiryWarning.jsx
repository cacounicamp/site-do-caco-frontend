import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { authService, SESSION_EXPIRED_EVENT } from '@/shared/services/authService';
import { redirectManager } from '@/shared/services/redirectManager';
import { useAuth } from '@/shared/contexts/AuthContext';
import { useToast } from '@/shared/ui/use-toast.jsx';

const WARN_BEFORE_MS = 5 * 60 * 1000;

/** Avisa antes de a sessão vencer e leva ao login quando ela vence. */
export function SessionExpiryWarning() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    const handleExpired = () => {
      if (pathname === '/login') return;
      toast({
        variant: 'destructive',
        title: 'Sessão expirada',
        description: 'Sua sessão expirou. Por favor, faça login novamente.',
      });
      redirectManager.saveRedirect(pathname + search, 'unauthenticated');
      navigate('/login');
    };

    window.addEventListener(SESSION_EXPIRED_EVENT, handleExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, handleExpired);
  }, [pathname, search, navigate, toast]);

  useEffect(() => {
    if (!isAuthenticated) return undefined;

    const delay = authService.getTimeUntilExpiry() - WARN_BEFORE_MS;
    if (delay > 2 ** 31 - 1) return undefined;

    const timer = setTimeout(() => {
      toast({
        title: 'Sessão expirando',
        description: 'Sua sessão vai expirar em poucos minutos. Salve seu trabalho.',
      });
    }, Math.max(delay, 0));
    return () => clearTimeout(timer);
  }, [isAuthenticated, toast]);

  return null;
}
