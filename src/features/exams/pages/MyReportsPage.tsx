import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { BoredFrog } from '@/shared/components/BoredFrog';
import { EmptyState } from '@/shared/components/EmptyState';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { MyReportsList } from '../components/report/MyReportsList';

/** Denúncias e pedidos de correção que a pessoa fez, com a resposta de quem analisou. */
export function MyReportsPage() {
  usePageTitle('Minhas denúncias');

  return (
    <div className="container py-8">
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <Link to="/provas" className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
            <ArrowLeft className="h-4 w-4" /> Banco de Provas
          </Link>
          <h1 className="mt-2 text-3xl font-bold">Minhas denúncias</h1>
        </div>
        <MyReportsList
          empty={
            <EmptyState art={<BoredFrog />} title="Nenhuma denúncia">
              Achou algo errado numa prova? Use a bandeira ao lado dela, no banco de provas.
            </EmptyState>
          }
        />
      </div>
    </div>
  );
}
