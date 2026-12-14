import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/shared/hooks/useAuth';
import { saveRedirect } from '@/shared/lib/redirect';
import { canEdit, isAdmin, isSuperAdmin } from '@/shared/lib/roles';
import { useEffect, type ReactNode } from 'react';

interface ProtectedRouteProps {
  children: ReactNode;
  requireAdmin?: boolean;
  requireEditor?: boolean;
  requireSuperAdmin?: boolean;
}

export function ProtectedRoute({
  children,
  requireAdmin = false,
  requireEditor = false,
  requireSuperAdmin = false,
}: ProtectedRouteProps) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  // Salva a localização atual antes de redirecionar para login
  useEffect(() => {
    if (!isAuthenticated) {
      saveRedirect(location.pathname + location.search);
    }
  }, [isAuthenticated, location]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && !isAdmin(user?.role)) {
    return <Navigate to="/" replace />;
  }

  if (requireEditor && !canEdit(user?.role)) {
    return <Navigate to="/" replace />;
  }

  if (requireSuperAdmin && !isSuperAdmin(user?.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
