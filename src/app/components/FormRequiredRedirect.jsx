import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { redirectManager } from '@/shared/services/redirectManager';

/**
 * Componente que escuta o evento global 'caco:form-required' emitido pelo
 * httpClient sempre que o backend retorna 403 com error="form_required".
 * Precisa ficar dentro de BrowserRouter para ter acesso ao useNavigate.
 */
export function FormRequiredRedirect() {
  const navigate = useNavigate();

  useEffect(() => {
    const handler = () => {
      const currentPath = window.location.pathname + window.location.search;
      
      // Não salva se já estamos na página do formulário
      if (!currentPath.startsWith('/formulario-perfil')) {
        // Salva o caminho atual para redirecionamento após o formulário
        redirectManager.saveFormRedirect(currentPath);
        navigate('/formulario-perfil', { replace: true });
      }
    };

    window.addEventListener('caco:form-required', handler);
    return () => window.removeEventListener('caco:form-required', handler);
  }, [navigate]);

  return null;
}
