import { Navigate, useLocation } from 'react-router-dom';

/** Leva um endereço antigo ao novo, mantendo o resto do caminho e os parâmetros. */
export function RenamedRoute({ from, to }: { from: string; to: string }) {
  const { pathname, search, hash } = useLocation();
  return <Navigate to={{ pathname: pathname.replace(from, to), search, hash }} replace />;
}
