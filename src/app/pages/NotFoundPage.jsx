import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePageTitle } from '@/shared/hooks/usePageTitle';

export function NotFoundPage() {
  usePageTitle('Página não encontrada');

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-6">
      <div className="w-full max-w-3xl mx-auto text-center space-y-12">
        {/* Arte Decorativa */}
        <div className="w-full max-w-xl mx-auto aspect-video rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center border-2 border-dashed border-primary/30">
          <div className="text-center text-muted-foreground p-8">
            <p className="text-lg font-medium">Arte decorativa</p>
            <p className="text-sm mt-2">Espaço reservado para ilustração</p>
          </div>
        </div>

        <div className="space-y-6">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground">
            Página não encontrada
          </h1>

          <p className="text-base md:text-lg text-muted-foreground max-w-lg mx-auto leading-relaxed">
            O endereço que você acessou não existe ou a página foi removida.
          </p>
        </div>

        <Button asChild size="lg" className="gap-2">
          <Link to="/">
            <Home className="h-5 w-5" />
            Voltar ao Início
          </Link>
        </Button>
      </div>
    </div>
  );
}
