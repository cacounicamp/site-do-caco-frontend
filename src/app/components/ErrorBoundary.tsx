import { Component, type ReactNode } from 'react';
import { Button } from '@/shared/ui/button';

/**
 * Evita a tela branca quando uma página quebra, inclusive quando o arquivo dela
 * sumiu do servidor depois de um deploy. Trocar de rota (`resetKey`) limpa o erro.
 */
interface ErrorBoundaryProps {
  resetKey: string;
  children: ReactNode;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidUpdate(previousProps: ErrorBoundaryProps) {
    if (this.state.hasError && previousProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div role="alert" className="flex flex-col items-center justify-center gap-4 min-h-[60vh] p-6 text-center">
        <h1 className="text-2xl font-bold">Algo deu errado</h1>
        <p className="text-muted-foreground max-w-md">
          Não foi possível carregar esta página. Recarregar costuma resolver.
        </p>
        <Button onClick={() => window.location.reload()}>Recarregar</Button>
      </div>
    );
  }
}
